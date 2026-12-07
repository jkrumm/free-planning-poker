import { createLifecycle } from 'basalt-server/lifecycle'
import { startTelemetry } from 'basalt-server/telemetry'
import { composeApi } from './app/compose.ts'
import { migrateOnStart } from './db/client.ts'
import { parseEnv } from './env.ts'
import { createApiTelemetry, telemetryOptions } from './telemetry.ts'
import { serveBun } from './ws/bun.transport.ts'
import { DRAIN_DEADLINE_MS, STOP_BUDGET_MS } from './ws/edge.ts'

// basalt-server's lifecycle owns the signals, a failed boot step, the drain and the process's exit.
const lifecycle = createLifecycle({
  version: process.env['GIT_SHA'],
  deadlineMs: DRAIN_DEADLINE_MS,
})

/**
 * A drain step, registered when its resource opens, so a failed boot drains what is open (basalt-server's DRAIN.md).
 * Ordinary steps run in registration order; a `last` step runs after them. A step that throws is recorded once.
 */
const step = (name: string, run: () => Promise<void>, last = false) =>
  lifecycle.onDrain(
    name,
    async () => {
      try {
        await run()
      } catch (error) {
        telemetry.server.recordError(error, { component: 'api', action: 'shutdown' }, 'high')
        throw error
      }
    },
    last ? { last: true } : {},
  )

const env = await lifecycle.boot('environment', () => parseEnv(process.env))
// The providers come first: an instrument made before them stays silent.
const options = telemetryOptions(env)
const exported =
  options === undefined
    ? undefined
    : await lifecycle.boot('telemetry', () => startTelemetry(options))
// Telemetry is registered right after it starts, and last, so a failed boot still flushes what it sent.
lifecycle.onDrain('telemetry', () => exported?.shutdown(), { last: true })
const telemetry = createApiTelemetry(env, { lines: (line) => console.error(line) })
if (env.migrateOnStart)
  await lifecycle.boot('migrations', () =>
    migrateOnStart({ url: env.databaseUrl, migrationsFolder: env.migrationsDir }),
  )
const api = await lifecycle.boot('composition', () =>
  composeApi(env, { now: Date.now, telemetry, health: lifecycle.health }),
)
// The pool is open: it closes after the ordinary steps, which write the rooms to it first.
step('database', () => api.close(), true)
const server = await lifecycle.boot('listener', () => serveBun(api.options))
telemetry.server.observeLoad(server.runtime.stats)

/**
 * The drain on SIGTERM, in the order the handoff needs (docs/v9/ARCHITECTURE.md, Server: Ownership and handoff): the
 * lifecycle turns `/api/health` to 503 first; every room is written and given up for the next process; the sockets
 * close with 4002 and are waited for; the listener lets its requests end and stops; the pool closes; telemetry is
 * sent last of all, as it was registered first of the `last` steps.
 */
let stopBy = 0
const left = () => Math.max(0, stopBy - Date.now())
step('rooms', () => {
  stopBy = Date.now() + STOP_BUDGET_MS
  return server.drain(STOP_BUDGET_MS)
})
step('sockets', async () => {
  const open = await server.drainSockets(left())
  if (open > 0) console.log(`drain: ${open} sockets still open`)
})
step('listener', () => server.close(left()))

if (api.options.spa === undefined)
  console.warn(
    `no room app at ${env.roomAppDir}: /room answers 404 (build it with bun run --filter @fpp/room build)`,
  )
console.log(`fpp api ${env.version} (${env.commit}) on port ${server.port}`)
