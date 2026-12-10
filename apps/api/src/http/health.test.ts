import { expect, test } from 'bun:test'
import {
  NO_BROWSER_LOGS,
  NO_MESSAGES,
  NO_ROOMS,
  NO_STATS,
  IGNORE_FAILURES,
} from '../../test/support.ts'
import type { HealthReport } from 'basalt-server/lifecycle'
import { createApp } from './app.ts'

const app = (status: HealthReport['status'], reasons: string[] = []) =>
  createApp({
    build: { version: '9.0.0', commit: 'abc123' },
    rooms: NO_ROOMS,
    stats: NO_STATS,
    messages: NO_MESSAGES,
    origins: new Set(),
    client: () => 'test',
    browserLogs: NO_BROWSER_LOGS,
    health: async () => ({ status, version: 'abc123', reasons }),
    failed: IGNORE_FAILURES,
  })

test('GET /api/health answers ok, and degraded while Postgres is away', async () => {
  const ok = await app('ok').handle(new Request('http://localhost/api/health'))
  expect(ok.status).toBe(200)
  expect(await ok.json()).toEqual({ status: 'ok', version: 'abc123', reasons: [] })
  const degraded = await app('degraded', ['postgres_unreachable']).handle(
    new Request('http://localhost/api/health'),
  )
  expect(degraded.status).toBe(200)
  expect(await degraded.json()).toEqual({
    status: 'degraded',
    version: 'abc123',
    reasons: ['postgres_unreachable'],
  })
})

test('GET /api/health answers 503 while the process drains', async () => {
  const draining = await app('draining').handle(new Request('http://localhost/api/health'))
  expect(draining.status).toBe(503)
  expect(await draining.json()).toEqual({ status: 'draining', version: 'abc123', reasons: [] })
})
