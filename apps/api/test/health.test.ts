/** The health route answers HEAD as it answers GET, so a HEAD-based probe reads the app as up. */
import { expect, test } from 'bun:test'
import { createApp } from '../src/http/app.ts'
import { HEALTHY, NO_BROWSER_LOGS, NO_MESSAGES, NO_ROOMS, NO_STATS } from './support.ts'

const app = createApp({
  build: { version: '9.0.0', commit: 'abc123' },
  rooms: NO_ROOMS,
  stats: NO_STATS,
  messages: NO_MESSAGES,
  browserLogs: NO_BROWSER_LOGS,
  origins: new Set(),
  client: () => 'test',
  health: HEALTHY,
  failed: () => {},
})

test('HEAD /api/health answers the status GET answers, with no body', async () => {
  const get = await app.handle(new Request('http://localhost/api/health'))
  const head = await app.handle(new Request('http://localhost/api/health', { method: 'HEAD' }))
  expect(get.status).toBe(200)
  expect(head.status).toBe(get.status)
  expect(await head.text()).toBe('')
})

test('HEAD /api/health answers 503 while the process drains', async () => {
  const draining = createApp({
    build: { version: '9.0.0', commit: 'abc123' },
    rooms: NO_ROOMS,
    stats: NO_STATS,
    messages: NO_MESSAGES,
    browserLogs: NO_BROWSER_LOGS,
    origins: new Set(),
    client: () => 'test',
    health: async () => ({ status: 'draining' as const, version: 'test', reasons: ['sigterm'] }),
    failed: () => {},
  })
  const head = await draining.handle(new Request('http://localhost/api/health', { method: 'HEAD' }))
  expect(head.status).toBe(503)
  expect(await head.text()).toBe('')
})
