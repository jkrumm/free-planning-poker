/**
 * The health probe runs about every 4.5 s (Traefik's check and the image's HEALTHCHECK), so its SQL must not export a span:
 * before this test it was 82.6 % of fpp-api's spans. The answer and the outage path are held by outage.server.test.ts.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test'
import { Effect, Scope, Tracer } from 'effect'
import type { RoomRuntime } from '@fpp/room-core/server'
import { startTestDatabase, type TestDatabase } from 'basalt-server/test'
import type { DbClient } from './db.ts'
import { postgresRooms } from '../src/app/rooms.ts'
import type { Run } from '../src/db/run.ts'
import { prepare } from './api.ts'

let cluster: TestDatabase
let db: DbClient

beforeAll(async () => {
  cluster = await startTestDatabase()
  db = await prepare(cluster.url)
}, 60_000)

afterAll(async () => {
  await db?.close()
  await cluster?.stop()
})

/** The rooms of the test's pool, with every span the probe starts recorded. */
function recorded() {
  const spans: string[] = []
  const tracer = Tracer.make({
    span: (options) => {
      spans.push(`${options.kind}:${options.name}`)
      return new Tracer.NativeSpan(options)
    },
  })
  const run: Run = (effect) => db.run(effect.pipe(Effect.withTracer(tracer)))
  const rooms = postgresRooms({
    run,
    scope: Scope.makeUnsafe(),
    ids: { bytes: (length) => new Uint8Array(length), newId: () => crypto.randomUUID() },
    now: () => new Date(),
    runtime: () => ({ seatOf: () => 0, inspect: () => undefined }) as unknown as RoomRuntime,
    exhausted: () => {},
    failed: (error) => {
      throw error
    },
  })
  return { rooms, spans }
}

test('the health probe answers ok and exports no span', async () => {
  const { rooms, spans } = recorded()
  expect(await rooms.health()).toBe('ok')
  expect(spans).toEqual([])
})
