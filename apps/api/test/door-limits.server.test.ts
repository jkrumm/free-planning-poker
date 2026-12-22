/**
 * The limits at the door (docs/v9/protocol.md, Transport; docs/v9/ARCHITECTURE.md, HTTP API) on the composed API
 * behind an edge that names the client: different addresses per client over lookups and upgrades, the hold only a
 * seat renews, and an office behind one address that meets none of them.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test'
import { sql } from 'drizzle-orm'
import { freePort, startTestDatabase, type TestDatabase, until } from 'basalt-server/test'
import { ADDRESSES_PER_CLIENT } from '../src/app/rate-limit.ts'
import { createRoom, type DbClient, prepare, query, startApi } from './api.ts'
import { hello, join, ORIGIN, TestClient, upgradeStatus } from './contract/client.ts'

const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE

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

const from = (client: string) => ({ 'cf-connecting-ip': client })
const lookup = (client: string, slug: string) =>
  api.http(`/rooms/${slug}`, { headers: from(client) })
const upgrade = (client: string, slug: string) =>
  upgradeStatus(api.port, `/api/ws/${slug}`, ORIGIN, from(client))

test('the 101st address of one client is refused on both paths, the first still answers, another client is untouched', async () => {
  const slug = await createRoom(api)
  const client = '203.0.113.1'
  expect((await lookup(client, slug)).status).toBe(200)
  // Lookups and upgrades fill one count, whether the address leads to a room or not.
  for (let nth = 1; nth < ADDRESSES_PER_CLIENT; nth += 1) {
    const address = `nobody-${nth}`
    if (nth % 2 === 0) expect((await lookup(client, address)).status).toBe(200)
    else expect(await upgrade(client, address)).toBe(404)
  }

  const refused = await lookup(client, 'one-more')
  expect(refused.status).toBe(429)
  expect(refused.headers.get('retry-after')).toBe('600')
  expect(await refused.json()).toEqual({ error: 'rate_limited' })
  expect(await upgrade(client, 'one-more')).toBe(429)

  expect((await lookup(client, slug)).status).toBe(200)
  expect(await upgrade(client, slug)).toBe(101)
  expect((await lookup('203.0.113.2', 'one-more')).status).toBe(200)
  expect(await upgrade('203.0.113.2', 'one-more')).toBe(404)

  now += 10 * MINUTE
  expect((await lookup(client, 'one-more')).status).toBe(200)
})

test('an upgrade without hello leaves the hold of the address as it was, and a seat renews it', async () => {
  const slug = await createRoom(api)
  const releaseAt = async () => {
    const [row] = await query<{ release_at: Date | string }>(
      db,
      sql`SELECT release_at FROM fpp.room_slug WHERE slug = ${slug}`,
    )
    return new Date(row!.release_at).getTime()
  }
  const before = await releaseAt()
  now += 2 * DAY
  const visitor = await TestClient.open(api.ws(slug), from('203.0.113.3'))
  // Lookups take the same pool, so a write the upgrade had started would have landed by then.
  for (let trip = 0; trip < 5; trip += 1) await lookup('203.0.113.3', slug)
  expect(await releaseAt()).toBe(before)

  visitor.send(hello({ name: 'Ann' }))
  await visitor.next('welcome')
  await until(async () => (await releaseAt()) > before, 'the renewed hold', 10_000)
  visitor.close()
})

test('an office of 30 people behind one address joins one room and reloads twice without a refusal', async () => {
  const slug = await createRoom(api)
  const office = '203.0.113.4'
  const enter = async (name: string, seatToken?: string) => {
    expect((await lookup(office, slug)).status).toBe(200)
    const seat = { name, ...(seatToken === undefined ? {} : { seatToken }) }
    return join(api.ws(slug), seat, from(office))
  }
  const people = Array.from({ length: 30 }, (_, nth) => `Person ${nth + 1}`)
  let seats = await Promise.all(people.map((name) => enter(name)))
  const opened = seats.map(({ client }) => client)
  for (let reload = 0; reload < 2; reload += 1) {
    // The new page connects while the server still holds the old socket: the worst case for the count of sockets.
    const again = await Promise.all(
      seats.map(({ welcome }, nth) => enter(people[nth]!, welcome.seatToken)),
    )
    expect(again.map(({ welcome }) => welcome.seat)).toEqual(
      seats.map(({ welcome }) => welcome.seat),
    )
    seats = again
    opened.push(...again.map(({ client }) => client))
  }
  expect(new Set(seats.map(({ welcome }) => welcome.seat)).size).toBe(30)
  for (const client of opened) client.close()
})
