import { expect, test } from 'bun:test'
import {
  NO_MESSAGES,
  NO_ROOMS,
  HEALTHY,
  NO_BROWSER_LOGS,
  IGNORE_FAILURES,
} from '../../test/support.ts'
import { createApp } from './app.ts'
import {
  STATS_CACHE_CONTROL,
  STATS_HISTORY_CACHE_CONTROL,
  STATS_VERSION,
  type StatsApi,
  type StatsBody,
  type StatsHistoryBody,
} from './stats.ts'

const figures = { rounds: 3, votes: 5, roomsCreated: 0, estimatorsNew: 1 }
const body: StatsBody = {
  version: STATS_VERSION,
  computedAt: '2026-06-10T12:00:00.000Z',
  totals: {
    rounds: 10,
    votes: 30,
    roomsCreated: 2,
    consensusRounds: 5,
    estimates: 36,
    users: 20_000,
  },
  consensusRate: 0.5,
  agreement: {
    byVoters: [{ voters: '2', rounds: 4, agreed: 2 }],
    bySpread: [{ apart: '0', rounds: 4 }],
  },
  last7: {
    current: { from: '2026-06-03', to: '2026-06-09', ...figures },
    previous: { from: '2026-05-27', to: '2026-06-02', ...figures },
    change: { rounds: 0, votes: null, roomsCreated: null, estimatorsNew: null },
  },
  weeks: [{ week: '2026-06-08', rounds: 3, consensus: 2 }],
  cards: [{ deck: 'fibonacci', label: '5', votes: 9 }],
  heatmap: [{ weekday: 1, hour: 9, rounds: 2 }],
  tablesOpen: 4,
  activationByDay: [{ day: '2026-06-10', created: 2, activated: 1 }],
  tablesOpenByDay: [{ day: '2026-06-09', peak: 6 }],
  weekOverWeek: {
    workingDays: 3,
    current: { from: '2026-06-08', to: '2026-06-10', ...figures },
    previous: { from: '2026-06-01', to: '2026-06-03', ...figures },
    change: { rounds: 0, votes: null, roomsCreated: null, estimatorsNew: null },
  },
}

const unavailable = async () => ({ ok: false, error: 'unavailable' }) as const

const appOf = (stats: Omit<StatsApi, 'traffic'>) =>
  createApp({
    build: { version: '9.0.0', commit: 'abc123' },
    rooms: NO_ROOMS,
    messages: NO_MESSAGES,
    origins: new Set(),
    client: () => 'test',
    stats: { traffic: async () => ({ ok: false, error: 'unavailable' }), ...stats },
    browserLogs: NO_BROWSER_LOGS,
    health: HEALTHY,
    failed: IGNORE_FAILURES,
  })

test('GET /api/stats carries the documented fields and a public Cache-Control', async () => {
  const response = await appOf({
    read: async () => ({ ok: true, body }),
    history: unavailable,
  }).handle(new Request('http://localhost/api/stats'))
  expect(response.status).toBe(200)
  expect(response.headers.get('cache-control')).toBe(STATS_CACHE_CONTROL)
  expect(STATS_CACHE_CONTROL).toBe('public, max-age=60, stale-while-revalidate=300')
  const json = (await response.json()) as StatsBody
  expect(Object.keys(json).toSorted()).toEqual(
    [
      'activationByDay',
      'agreement',
      'last7',
      'cards',
      'computedAt',
      'consensusRate',
      'heatmap',
      'tablesOpen',
      'tablesOpenByDay',
      'totals',
      'version',
      'weekOverWeek',
      'weeks',
    ].toSorted(),
  )
  expect(json).toEqual(body)
})

test('GET /api/stats answers 503 and is not cached while the figures cannot be read', async () => {
  const response = await appOf({ read: unavailable, history: unavailable }).handle(
    new Request('http://localhost/api/stats'),
  )
  expect(response.status).toBe(503)
  expect(response.headers.get('cache-control')).toBe('no-store')
  expect(await response.json()).toEqual({ error: 'unavailable' })
})

const series: StatsHistoryBody = {
  version: STATS_VERSION,
  computedAt: '2026-06-10T12:00:00.000Z',
  days: {
    from: '2026-06-09',
    rounds: [2, 3],
    votes: [4, 6],
    estimatorsNew: [1, 0],
    roomsCreated: [0, 1],
    estimatorsReturned: [0, 1],
    roomsReturned: [0, 0],
    estimatorsReturning30d: [5, 6],
    roomsReturning30d: [2, 2],
  },
  weeks: { from: '2026-06-08', estimatorsWtd: [1], estimatorsWtdReturning: [0] },
  months: { from: '2026-06', size: [1], cohorts: [{ cohort: '2026-06', active: [1] }] },
}

test('GET /api/stats/history carries the series with its own Cache-Control, and 503 when it cannot be read', async () => {
  const answered = await appOf({
    read: unavailable,
    history: async () => ({ ok: true, body: series }),
  }).handle(new Request('http://localhost/api/stats/history'))
  expect(answered.status).toBe(200)
  expect(answered.headers.get('cache-control')).toBe(STATS_HISTORY_CACHE_CONTROL)
  expect(STATS_HISTORY_CACHE_CONTROL).toBe('public, max-age=3600, stale-while-revalidate=300')
  expect(await answered.json()).toEqual(series)

  const failed = await appOf({ read: unavailable, history: unavailable }).handle(
    new Request('http://localhost/api/stats/history'),
  )
  expect(failed.status).toBe(503)
  expect(failed.headers.get('cache-control')).toBe('no-store')
})
