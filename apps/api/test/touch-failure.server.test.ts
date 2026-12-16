/**
 * The address touch of a room join (`directory.resolve`): a bug in it reaches `deps.failed` once, the answer of the
 * visit is the room's key all the same, and closing the scope at drain interrupts a touch still running.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test'
import type { SQL } from 'drizzle-orm'
import { PgDialect } from 'drizzle-orm/pg-core'
import { Effect, Exit, Scope } from 'effect'
import type { IdSource, RoomRuntime } from '@fpp/room-core/server'
import type { Slug } from '@fpp/room-core/types'
import { freePort, startTestDatabase, type TestDatabase } from 'basalt-server/test'
import type { DbClient } from './db.ts'
import { postgresRooms } from '../src/app/rooms.ts'
import { Db } from '../src/db/client.ts'
import { DbDefect } from '../src/db/resilience.ts'
import type { Run } from '../src/db/run.ts'
import { createRoom, prepare, roomIdOf, startApi } from './api.ts'

let cluster: TestDatabase
let db: DbClient
let api: Awaited<ReturnType<typeof startApi>>

beforeAll(async () => {
  cluster = await startTestDatabase()
  db = await prepare(cluster.url)
  api = await startApi(cluster.url, await freePort())
}, 60_000)

afterAll(async () => {
  await api?.stop()
  await db?.close()
  await cluster?.stop()
})

const dialect = new PgDialect()

/** The pool's `Db`, except that the statement of the address touch runs `touch` instead. */
const runWith =
  (touch: () => Effect.Effect<never>): Run =>
  (effect) =>
    db.run(
      Effect.gen(function* () {
        const real = yield* Db
        const execute = (statement: SQL) =>
          dialect.sqlToQuery(statement).sql.includes('UPDATE fpp.room_slug')
            ? touch()
            : real.execute(statement)
        const wrapped = new Proxy(real, {
          get: (target, property, receiver) =>
            property === 'execute' ? execute : Reflect.get(target, property, receiver),
        })
        return yield* effect.pipe(Effect.provideService(Db, wrapped))
      }),
    )

/** The rooms on the test's pool, with the touch's statement replaced; `failed` collects what is reported. */
function roomsOn(run: Run, scope: Scope.Scope, failed: (error: unknown) => void) {
  return postgresRooms({
    run,
    scope,
    ids: {
      bytes: (length) => new Uint8Array(length),
      newId: () => crypto.randomUUID(),
    } as IdSource,
    now: () => new Date(),
    runtime: () => ({ inspect: () => undefined }) as unknown as RoomRuntime,
    exhausted: () => {},
    failed,
  })
}

test('a bug in the touch is reported once, the visit still answers the key, and a second visit of the day touches no more', async () => {
  const slug = (await createRoom(api)) as Slug
  const roomId = await roomIdOf(db, slug)
  const scope = Scope.makeUnsafe()
  const reported: unknown[] = []
  let reportedOnce!: () => void
  const first = new Promise<void>((resolve) => (reportedOnce = resolve))
  let touches = 0
  const rooms = roomsOn(
    runWith(() => {
      touches += 1
      return Effect.die(new Error('the touch is broken'))
    }),
    scope,
    (error) => {
      reported.push(error)
      reportedOnce()
    },
  )
  expect(await rooms.directory.resolve(slug)).toBe(String(roomId))
  await first
  expect(reported).toHaveLength(1)
  expect(reported[0]).toBeInstanceOf(DbDefect)

  // A second and a third visit: the second round trip leaves a touch forked by the first of them time to run.
  expect(await rooms.directory.resolve(slug)).toBe(String(roomId))
  expect(await rooms.directory.resolve(slug)).toBe(String(roomId))
  expect(touches).toBe(1)
  expect(reported).toHaveLength(1)
  await Effect.runPromise(Scope.close(scope, Exit.void))
})

test('closing the scope at drain interrupts a touch still running, and reports nothing', async () => {
  const slug = (await createRoom(api)) as Slug
  const roomId = await roomIdOf(db, slug)
  const scope = Scope.makeUnsafe()
  const reported: unknown[] = []
  let started!: () => void
  const running = new Promise<void>((resolve) => (started = resolve))
  let interrupted!: () => void
  const ended = new Promise<void>((resolve) => (interrupted = resolve))
  const rooms = roomsOn(
    runWith(() =>
      Effect.sync(started).pipe(
        Effect.andThen(Effect.never),
        Effect.onInterrupt(() => Effect.sync(interrupted)),
      ),
    ),
    scope,
    (error) => reported.push(error),
  )
  expect(await rooms.directory.resolve(slug)).toBe(String(roomId))
  await running
  await Effect.runPromise(Scope.close(scope, Exit.void))
  await ended
  expect(reported).toHaveLength(0)
})
