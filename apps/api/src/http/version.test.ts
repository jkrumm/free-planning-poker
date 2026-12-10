import { expect, test } from 'bun:test'
import {
  NO_MESSAGES,
  NO_ROOMS,
  NO_STATS,
  HEALTHY,
  NO_BROWSER_LOGS,
  IGNORE_FAILURES,
} from '../../test/support.ts'
import { createApp } from './app.ts'

test('GET /api/version names the running build', async () => {
  const app = createApp({
    build: { version: '9.0.0', commit: 'abc123' },
    rooms: NO_ROOMS,
    stats: NO_STATS,
    messages: NO_MESSAGES,
    origins: new Set(),
    client: () => 'test',
    browserLogs: NO_BROWSER_LOGS,
    health: HEALTHY,
    failed: IGNORE_FAILURES,
  })
  const response = await app.handle(new Request('http://localhost/api/version'))
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ version: '9.0.0', commit: 'abc123' })
})
