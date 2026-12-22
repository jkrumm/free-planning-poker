/**
 * The HTTP edge's telemetry (rule `transport.md`): one server span per request, named by the route template, and an
 * exception thrown in a route recorded once. Spans and logs are read from basalt-server's recording.
 */
import { afterEach, beforeEach, expect, test } from 'bun:test'
import { ATTR } from '@fpp/telemetry/names'
import { SpanKind, SpanStatusCode } from 'basalt-server/telemetry'
import { recordingTelemetry } from 'basalt-server/test'
import { parseEnv } from '../../src/env.ts'
import { createApp } from '../../src/http/app.ts'
import type { StatsApi } from '../../src/http/stats.ts'
import { createApiTelemetry } from '../../src/telemetry.ts'
import { ENV, HEALTHY, NO_BROWSER_LOGS, NO_MESSAGES, NO_ROOMS, NO_STATS } from '../support.ts'

let recording: ReturnType<typeof recordingTelemetry>
beforeEach(() => {
  recording = recordingTelemetry()
})
afterEach(() => recording.stop())

function appOf(stats: StatsApi = NO_STATS) {
  const telemetry = createApiTelemetry(parseEnv({ ...ENV }))
  return createApp({
    build: { version: '9.0.0', commit: 'abc123' },
    rooms: NO_ROOMS,
    stats,
    messages: NO_MESSAGES,
    browserLogs: NO_BROWSER_LOGS,
    origins: new Set(),
    client: () => 'test',
    health: HEALTHY,
    failed: (error) =>
      telemetry.server.recordError(error, { component: 'http', action: 'request' }, 'high'),
  })
}

const get = (app: ReturnType<typeof appOf>, path: string) =>
  app.handle(new Request(`http://localhost${path}`))

const serverSpans = () => recording.spans.filter((span) => span.kind === SpanKind.SERVER)
const exceptions = () =>
  recording.logs.filter((log) => log.attributes[ATTR.EXCEPTION_TYPE] !== undefined)

test('GET /api/version produces one server span', async () => {
  expect((await get(appOf(), '/api/version')).status).toBe(200)
  expect(serverSpans().map((span) => span.name)).toEqual(['GET /api/version'])
  expect(exceptions()).toEqual([])
})

test('a room route is named by its template, never by the slug', async () => {
  await get(appOf(), '/api/rooms/zq7-slugmark')
  expect(serverSpans().map((span) => span.name)).toEqual(['GET /api/rooms/:slug'])
  expect(JSON.stringify(recording.spans)).not.toContain('zq7')
})

test('the health probe gets no span', async () => {
  await get(appOf(), '/api/health')
  expect(serverSpans()).toEqual([])
})

test('a route that throws records one exception and answers 500', async () => {
  const app = appOf({
    read: async () => {
      throw new Error('zq7 boom')
    },
    history: async () => ({ ok: false, error: 'unavailable' }),
    traffic: async () => ({ ok: false, error: 'unavailable' }),
  })
  const response = await get(app, '/api/stats')
  expect(response.status).toBe(500)
  expect(response.headers.get('content-type')).toBe('application/problem+json')
  expect(await response.text()).not.toContain('zq7')
  const [span, ...others] = serverSpans()
  expect(others).toEqual([])
  expect(span?.status.code).toBe(SpanStatusCode.ERROR)
  expect(exceptions().map((log) => [log.body, log.spanId])).toEqual([
    ['http request failed', span?.spanId],
  ])
})

test('an unknown route keeps its 404 and records no exception', async () => {
  expect((await get(appOf(), '/api/nothing')).status).toBe(404)
  expect(exceptions()).toEqual([])
})
