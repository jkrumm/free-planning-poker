/**
 * The address touch of a room join (`directory.resolve`): a bug in it reaches `deps.failed` once, and the answer of the
 * visit is the room's key all the same. One touch per address and UTC day.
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
let touches = 0
let api: Awaited<ReturnType<typeof startApi>>
const scope = Scope.makeUnsafe()

beforeAll(async () => {
  cluster = await startTestDatabase()
  db = await prepare(cluster.url)
  api = await startApi(cluster.url, await freePort())
}, 60_000)

afterAll(async () => {
  await api?.stop()
  await Effect.runPromise(Scope.close(scope, Exit.void))
  await db?.close()
  await cluster?.stop()
})

const dialect = new PgDialect()

/** The pool's `Db`, except that the statement of the address touch dies with a plain error: a bug, not an outage. */
const run: Run = (effect) =>
  db.run(
    Effect.gen(function* () {
      const real = yield* Db
      const execute = (statement: SQL) => {
        if (!dialect.sqlToQuery(statement).sql.includes('UPDATE fpp.room_slug'))
          return real.execute(statement)
        touches += 1
        return Effect.die(new Error('the touch is broken'))
      }
      const wrapped = new Proxy(real, {
        get: (target, property, receiver) =>
          property === 'execute' ? execute : Reflect.get(target, property, receiver),
      })
      return yield* effect.pipe(Effect.provideService(Db, wrapped))
    }),
  )

test('a bug in the touch is reported once, the visit still answers the key, and a second visit of the day touches no more', async () => {
  const slug = (await createRoom(api)) as Slug
  const roomId = await roomIdOf(db, slug)
  const reported: unknown[] = []
  let reportedOnce!: () => void
  const first = new Promise<void>((resolve) => (reportedOnce = resolve))
  const rooms = postgresRooms({
    run,
    scope,
    ids: {
      bytes: (length) => new Uint8Array(length),
      newId: () => crypto.randomUUID(),
    } as IdSource,
    now: () => new Date(),
    runtime: () => ({ inspect: () => undefined }) as unknown as RoomRuntime,
    exhausted: () => {},
    failed: (error) => {
      reported.push(error)
      reportedOnce()
    },
  })
  expect(await rooms.directory.resolve(slug)).toBe(String(roomId))
  await first
  expect(reported).toHaveLength(1)
  expect(reported[0]).toBeInstanceOf(DbDefect)

  expect(await rooms.directory.resolve(slug)).toBe(String(roomId))
  expect(touches).toBe(1)
  expect(reported).toHaveLength(1)
})
