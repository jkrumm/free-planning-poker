/**
 * The allowance of rooms (docs/v9/ARCHITECTURE.md, HTTP API): 20 creations or namings per client in ten minutes,
 * on the composed API behind an edge that names the client.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test'
import { freePort, startTestDatabase, type TestDatabase } from 'basalt-server/test'
import { type DbClient, prepare, startApi } from './api.ts'
import { hello, TestClient } from './contract/client.ts'

const MINUTE = 60_000

let cluster: TestDatabase
let db: DbClient
let api: Awaited<ReturnType<typeof startApi>>
let now = Date.now()

beforeAll(async () => {
  cluster = await startTestDatabase()
  db = await prepare(cluster.url)
  api = await startApi(cluster.url, await freePort(), {
    now: () => now,
    env: { CLIENT_IP_HEADER: 'cf-connecting-ip' },
  })
}, 60_000)

afterAll(async () => {
  await api?.stop()
  await db?.close()
  await cluster?.stop()
})

const create = (client: string) =>
  api.http('/rooms', { method: 'POST', body: '{}', headers: { 'cf-connecting-ip': client } })

const name = (client: string, slug: string, token: string, wanted: string) =>
  api.http(`/rooms/${slug}/name`, {
    method: 'PUT',
    body: JSON.stringify({ name: wanted }),
    headers: { 'cf-connecting-ip': client, authorization: `Bearer ${token}` },
  })

test('the 21st creation of one client in ten minutes is refused, a naming counted, and another client is served', async () => {
  const slugs: string[] = []
  for (let made = 0; made < 19; made += 1) {
    const response = await create('203.0.113.1')
    expect(response.status).toBe(201)
    slugs.push(((await response.json()) as { slug: string }).slug)
  }
  const slug = slugs[0]!
  const seat = await TestClient.open(api.ws(slug))
  seat.send(hello({ name: 'Ann' }))
  const { seatToken } = await seat.next('welcome')
  // Without a seat a naming spends nothing.
  expect((await name('203.0.113.1', slug, 'stranger', 'team-stranger')).status).toBe(403)
  expect((await name('203.0.113.1', slug, seatToken, 'team-alpha')).status).toBe(200)

  expect((await name('203.0.113.1', slug, seatToken, 'team-beta')).status).toBe(429)
  const refused = await create('203.0.113.1')
  expect(refused.status).toBe(429)
  expect(refused.headers.get('retry-after')).toBe('600')
  expect(await refused.json()).toEqual({ error: 'rate_limited' })
  expect((await create('203.0.113.2')).status).toBe(201)

  now += 10 * MINUTE
  expect((await create('203.0.113.1')).status).toBe(201)
  seat.socket.close()
})
