import type { IdSource, RoomRuntime } from '@fpp/room-core/server'
import type { Slug } from '@fpp/room-core/types'
import { expect, test } from 'bun:test'
import { Transactions } from 'basalt-server/effect'
import * as Effect from 'effect/Effect'
import * as Fiber from 'effect/Fiber'
import * as Scope from 'effect/Scope'
import * as TestClock from 'effect/testing/TestClock'
import { Db } from '../db/client.ts'
import type { Run } from '../db/run.ts'
import { bearer } from '../http/rooms.ts'
import { drawNumbers, postgresRooms, REMEMBERED_ADDRESSES } from './rooms.ts'

/**
 * The directory on a stand-in Postgres: every address leads to the room `room` names, until `away`. Time is Effect's
 * test clock, so the retries of an outage cost no waiting.
 */
function directoryOn() {
  const postgres = { room: 0, away: false, day: '2026-01-01' }
  const loaded = new Set<string>()
  const db = {
    execute: () =>
      Effect.suspend(() =>
        postgres.away
          ? Effect.die({ _tag: 'SqlError', code: 'ECONNREFUSED' })
          : Effect.succeed({
              rows: [{ room_id: postgres.room, created_at: new Date(0), released: false }],
            }),
      ),
  }
  const run: Run = (effect) =>
    Effect.runPromise(
      Effect.gen(function* () {
        const fiber = yield* Effect.forkChild(effect)
        yield* TestClock.adjust('1 minute')
        return yield* Fiber.join(fiber)
      }).pipe(
        Effect.provideService(Db, db as never),
        Effect.provideService(Transactions, {} as never),
        Effect.provide(TestClock.layer()),
      ),
    )
  const rooms = postgresRooms({
    run,
    scope: Scope.makeUnsafe(),
    ids: { bytes: (length) => new Uint8Array(length) } as IdSource,
    now: () => new Date(`${postgres.day}T12:00:00Z`),
    runtime: () =>
      ({
        inspect: (key: string) => (loaded.has(key) ? {} : undefined),
        seatOf: () => undefined,
      }) as unknown as RoomRuntime,
    exhausted: () => {},
    failed: () => {},
  })
  const visit = (slug: number, room = slug) => {
    postgres.room = room
    return rooms.directory.resolve(String(slug) as Slug, null)
  }
  const sit = async (slug: number) => {
    const key = await visit(slug)
    if (typeof key === 'string') rooms.directory.seated(String(slug) as Slug, key)
  }
  return { postgres, loaded, rooms, visit, sit }
}

test('remembered addresses stay bounded, and a room in play is still reached while Postgres is away', async () => {
  const { postgres, loaded, rooms, visit } = directoryOn()
  loaded.add('1')
  await visit(100_000, 1)
  const others = REMEMBERED_ADDRESSES * 2
  for (let nth = 1; nth <= others; nth += 1) await visit(100_000 + nth)
  expect(rooms.remembered().known).toBe(REMEMBERED_ADDRESSES)

  postgres.away = true
  expect(await visit(100_000)).toBe('1')
  expect(await visit(100_000 + others)).toBe(String(100_000 + others))
  expect(await visit(100_001)).toBe('unavailable')
})

test('while Postgres is away a stranger cannot tell a remembered address from any other', async () => {
  const { postgres, rooms, visit } = directoryOn()
  await visit(100_000)
  postgres.away = true
  for (const slug of ['100000', '100001']) {
    for (const token of ['no-such-seat', undefined]) {
      const error = token === undefined ? 'not_seated' : 'unavailable'
      expect(await rooms.api.topics({ slug, token })).toEqual({ ok: false, error })
      expect(await rooms.api.setAccess({ slug, token, access: 'open', signOut: false })).toEqual({
        ok: false,
        error,
      })
    }
  }
})

test('a seat writes its address once a day, and an address only looked up is not written', async () => {
  const { postgres, rooms, visit, sit } = directoryOn()
  await visit(100_004)
  expect(rooms.remembered().touched).toBe(0)
  for (const slug of [100_001, 100_002, 100_002]) await sit(slug)
  expect(rooms.remembered().touched).toBe(2)

  postgres.day = '2026-01-02'
  await sit(100_003)
  expect(rooms.remembered().touched).toBe(1)
})

test('drawn numbers have six digits, and four bytes past the last full range are drawn again', () => {
  const batches = [
    [0xff, 0xff, 0xff, 0xff],
    [0, 0, 0, 0],
    [0, 0, 0, 1],
  ]
  const numbers = drawNumbers(() => new Uint8Array(batches.shift() ?? [0, 0, 0, 2]), 3)
  expect(numbers).toEqual(['100000', '100001', '100002'])
})

test('a seat token is read from a Bearer header only', () => {
  expect(bearer('Bearer abc_DEF-123')).toBe('abc_DEF-123')
  for (const header of [undefined, '', 'Basic abc', 'Bearer ', 'Bearer a b', 'bearer abc'])
    expect(bearer(header)).toBeUndefined()
})
