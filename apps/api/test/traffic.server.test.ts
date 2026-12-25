/**
 * `GET /api/stats/traffic` through the API as composed, against a fake Umami: v1's rows and Umami's join at the seam,
 * small entries fold, no hostname leaves, and without a key the route still answers v1's figures.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test'
import { sql } from 'drizzle-orm'
import { freePort, startTestDatabase, type TestDatabase, until } from 'basalt-server/test'
import type { TrafficBody } from '../src/http/stats.ts'
import { prepare, query, startApi } from './api.ts'
import type { DbClient } from './db.ts'

const NOW = Date.parse('2026-06-10T12:00:00Z')
const KEY = 'read-key'
const SEEN: { path: string; params: URLSearchParams; authorization: string | null }[] = []

let cluster: TestDatabase
let db: DbClient
let umami: ReturnType<typeof Bun.serve>

/** A day of the fake: 30 visits from DE and 4 from AT, one referrer of a team tool. */
function answer(url: URL): unknown {
  if (url.pathname.endsWith('/stats')) return { pageviews: 60, visits: 34 }
  // A breakdown's page views are a string: Postgres sums Umami's counts into a numeric.
  const row = (name: string, visits: number) => ({ name, visits, pageviews: String(visits * 2) })
  switch (url.searchParams.get('type')) {
    case 'country':
      return [row('DE', 30), row('AT', 4)]
    case 'device':
      return [row('laptop', 20), row('mobile', 14)]
    case 'path':
      return [row('/', 10), row('/room/:slug', 20)]
    case 'channel':
      return [row('organicSearch', 12), row('direct', 10), row('referral', 12)]
    default:
      return [row('teams.microsoft.com', 11), row('intranet.example.com', 1)]
  }
}

beforeAll(async () => {
  cluster = await startTestDatabase()
  db = await prepare(cluster.url)
  // v1 counted until 2026-06-08; Umami's beta days before it are not to be counted again.
  await db.db.execute(sql`
    INSERT INTO fpp.stat_daily (day, metric, dimension, value) VALUES
      ('2026-06-07', 'page_views', 'HOME', 40), ('2026-06-07', 'visits', '', 20),
      ('2026-06-07', 'visits_by_country', 'DE', 15), ('2026-06-07', 'visits_by_country', 'CH', 5),
      ('2026-06-07', 'visits_by_device', 'desktop', 20), ('2026-06-07', 'visits_by_source', 'search', 20),
      ('2026-06-08', 'page_views', 'ROOM', 10), ('2026-06-08', 'visits', '', 5),
      ('2026-06-08', 'v1_users', '', 100)`)
  umami = Bun.serve({
    port: await freePort(),
    hostname: '127.0.0.1',
    fetch(request) {
      const url = new URL(request.url)
      SEEN.push({
        path: url.pathname,
        params: url.searchParams,
        authorization: request.headers.get('authorization'),
      })
      return Response.json(answer(url))
    },
  })
}, 60_000)

afterAll(async () => {
  await umami?.stop(true)
  await db?.close()
  await cluster?.stop()
})

const traffic = async (api: Awaited<ReturnType<typeof startApi>>, days: string) => {
  const response = await api.http(`/stats/traffic?days=${days}`)
  expect(response.status).toBe(200)
  return (await response.json()) as TrafficBody
}

test('without a key nothing asks Umami and the route answers v1 figures', async () => {
  const api = await startApi(cluster.url, await freePort(), { now: () => NOW })
  try {
    const body = await traffic(api, 'all')
    expect(SEEN).toEqual([])
    expect(body.days).toEqual({ from: '2026-06-07', pageViews: [40, 10], visits: [20, 5] })
    expect(body.switchedOn).toBeNull()
    expect(body.countries).toEqual([
      { name: 'DE', value: 15 },
      { name: 'other', value: 5 },
    ])
    expect((await api.http('/stats/traffic?days=7')).status).toBe(422)
  } finally {
    await api.stop()
  }
})

test('an answer that does not decode is recorded apart from no answer', async () => {
  const odd = Bun.serve({
    port: await freePort(),
    hostname: '127.0.0.1',
    fetch: () => Response.json({ pageviews: 'many' }),
  })
  const recorded: unknown[] = []
  const api = await startApi(cluster.url, await freePort(), {
    now: () => NOW,
    env: {
      UMAMI_URL: `http://127.0.0.1:${odd.port}`,
      UMAMI_API_KEY: KEY,
      UMAMI_WEBSITE_ID: 'site',
    },
    recordError: (error) => recorded.push(error),
  })
  try {
    await until(() => Promise.resolve(recorded.length > 0), 'the failed read', 20_000)
    expect((recorded[0] as Error).name).toBe('UmamiUnreadable')
  } finally {
    await api.stop()
    await odd.stop(true)
  }
}, 30_000)

test('an answer that breaks off is recorded as no answer', async () => {
  const cut = Bun.listen({
    port: await freePort(),
    hostname: '127.0.0.1',
    socket: {
      data(socket) {
        socket.end(
          'HTTP/1.1 200 OK\r\ncontent-type: application/json\r\ncontent-length: 100\r\nconnection: close\r\n\r\n{"pageviews":',
        )
      },
    },
  })
  const recorded: unknown[] = []
  const api = await startApi(cluster.url, await freePort(), {
    now: () => NOW,
    env: {
      UMAMI_URL: `http://127.0.0.1:${cut.port}`,
      UMAMI_API_KEY: KEY,
      UMAMI_WEBSITE_ID: 'site',
    },
    recordError: (error) => recorded.push(error),
  })
  try {
    // The runtime refuses the short body, so the read fails there and not in the decoding.
    const short = await fetch(`http://127.0.0.1:${cut.port}`)
    expect(short.status).toBe(200)
    await expect(short.text()).rejects.toThrow()
    await until(() => Promise.resolve(recorded.length > 0), 'the failed read', 20_000)
    expect((recorded[0] as Error).name).toBe('UmamiUnavailable')
  } finally {
    await api.stop()
    cut.stop(true)
  }
}, 30_000)

test('with a key the missing days are read and both counters join at the seam', async () => {
  const api = await startApi(cluster.url, await freePort(), {
    now: () => NOW,
    env: {
      UMAMI_URL: `http://127.0.0.1:${umami.port}`,
      UMAMI_API_KEY: KEY,
      UMAMI_WEBSITE_ID: 'site',
    },
  })
  try {
    await until(
      async () =>
        (await query(db, sql`SELECT 1 FROM fpp.stat_daily WHERE metric = 'umami_visits'`))
          .length === 30,
      '30 days of Umami',
      20_000,
    )
    expect(SEEN.every((call) => call.authorization === `Bearer ${KEY}`)).toBe(true)
    expect(SEEN.every((call) => call.params.get('tag') === 'v9')).toBe(true)
    const body = await traffic(api, 'all')
    expect(body.switchedOn).toBe('2026-06-08')
    // The 8th holds both counters, the 9th Umami alone, and the beta's earlier days are left out.
    expect(body.days).toEqual({
      from: '2026-06-07',
      pageViews: [40, 70, 60],
      visits: [20, 39, 34],
    })
    expect(body.countries).toEqual([
      { name: 'DE', value: 75 },
      { name: 'other', value: 13 },
    ])
    expect(body.sources).toEqual([
      { name: 'search', value: 44 },
      { name: 'chat', value: 22 },
      { name: 'direct', value: 20 },
      { name: 'other', value: 2 },
    ])
    expect(body.devices.map((entry) => entry.name)).toEqual(['desktop', 'mobile'])
    expect(JSON.stringify(body)).not.toContain('microsoft')
    expect(JSON.stringify(body)).not.toContain('example.com')
    expect((await traffic(api, '30')).days.from).toBe('2026-06-07')
  } finally {
    await api.stop()
  }
}, 30_000)
