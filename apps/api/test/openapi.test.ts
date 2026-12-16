/** The API's OpenAPI document is committed as apps/api/openapi.json; this fails while the routes and the file differ. `make spec` rewrites it. */
import { expect, test } from 'bun:test'
import { createApp } from '../src/http/app.ts'
import { checkApiContract } from '../src/http/contract.ts'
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

test('apps/api/openapi.json is the document of the routes', async () => {
  expect(await checkApiContract({ app })).toEqual([])
})
