/**
 * The API as its own process on a private Postgres: of two processes on one database only the one that claimed a room
 * last may write it (docs/v9/ARCHITECTURE.md, Server: Ownership and handoff; invariant 12). A deploy and a kill
 * mid-round are `handoff/handoff.server.test.ts`.
 */
import { afterAll, afterEach, beforeAll, expect, test } from 'bun:test'
import { CLOSE_CODES } from '@fpp/room-core/types'
import { freePort, startTestDatabase, type TestDatabase, until } from 'basalt-server/test'
import type { DbClient } from '../src/db/client.ts'
import { createRoom, prepare, roomIdOf, spawnApi, storedSeq } from './api.ts'
import { join, type TestClient } from './contract/client.ts'

let cluster: TestDatabase
let db: DbClient
const processes: Awaited<ReturnType<typeof spawnApi>>[] = []
const open: TestClient[] = []

const spawn = async () => {
  const api = await spawnApi(cluster.url, await freePort())
  processes.push(api)
  return api
}

beforeAll(async () => {
  cluster = await startTestDatabase()
  db = await prepare(cluster.url)
}, 60_000)

afterEach(async () => {
  for (const client of open.splice(0)) client.close()
  for (const api of processes.splice(0)) await api.kill()
})

afterAll(async () => {
  await db?.close()
  await cluster?.stop()
})

let ids = 0
const cmd = (client: TestClient, type: string, payload: Record<string, unknown>) => {
  const id = `p${(ids += 1)}`
  client.send({ frame: 'cmd', id, type, payload })
  return client.next('ack', (frame) => frame.id === id)
}
const lastSeq = (client: TestClient) =>
  Math.max(...client.frames.map((frame) => ('seq' in frame ? frame.seq : 0)))

test("of two processes on one database, the first's next write after the second's claim is lost and closes its sockets with 4002 within 1 s", async () => {
  const first = await spawn()
  const second = await spawn()
  const slug = await createRoom(first)
  const roomId = await roomIdOf(db, slug)
  const alice = await join(first.ws(slug), { name: 'Alice' })
  open.push(alice.client)
  await until(
    async () => (await storedSeq(db, roomId)) >= lastSeq(alice.client),
    'the snapshot of the last event',
    10_000,
  )
  // The second process claims the room: the epoch moves on.
  const bob = await join(second.ws(slug), { name: 'Bob' })
  open.push(bob.client)

  const round = alice.welcome.view.activity.current
  await cmd(alice.client, 'poker.vote', { round, card: '3' })
  const acked = Date.now()
  const closed = await alice.client.closed
  expect(closed.code).toBe(CLOSE_CODES.draining)
  expect(Date.now() - acked).toBeLessThan(1_000)
}, 30_000)
