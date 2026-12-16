/** Rewrites apps/api/openapi.json from the routes (`make spec`); the contract test fails while the file differs. */
import { createApp } from '../src/http/app.ts'
import { checkApiContract } from '../src/http/contract.ts'
import { HEALTHY, NO_BROWSER_LOGS, NO_MESSAGES, NO_ROOMS, NO_STATS } from '../test/support.ts'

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

const problems = await checkApiContract({ app, write: true })
if (problems.length > 0) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log('wrote apps/api/openapi.json')
