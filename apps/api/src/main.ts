import { createLifecycle } from 'basalt-server/lifecycle'
import { startTelemetry } from 'basalt-server/telemetry'
import { bootApi } from './app/compose.ts'
import { applyMigrations } from './db/client.ts'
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
 * Steps run in registration order. A step that throws is recorded once.
 */
const step = (name: string, run: () => Promise<void>, options?: { expectedMs: number }) =>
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
    options,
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
    applyMigrations({ url: env.databaseUrl, migrationsFolder: env.migrationsDir }),
  )

/**
 * The drain on SIGTERM, in the order the handoff needs (docs/v9/ARCHITECTURE.md, Server: Ownership and handoff): the
 * lifecycle turns `/api/health` to 503 first; every room is written and given up for the next process; the sockets
 * close with 4002 and are waited for; the listener stays open until `DRAIN_LINGER_MS` after the signal, then lets its requests end and stops; then the runtime is disposed (the
 * jobs stop, the writes in flight land, the pool closes) and telemetry shuts down last. The steps are registered
 * before the runtime is built, as steps run in registration order; the server they stop is built from the runtime.
 */
let server: Awaited<ReturnType<typeof serveBun>> | undefined
let stopBy = 0
let lingerUntil = 0
const left = () => Math.max(0, stopBy - Date.now())
step('rooms', async () => {
  stopBy = Date.now() + STOP_BUDGET_MS
  lingerUntil = Date.now() + env.drainLingerMs
  await server?.drain(STOP_BUDGET_MS)
})
step('sockets', async () => {
  const open = (await server?.drainSockets(left())) ?? 0
  if (open > 0) console.log(`drain: ${open} sockets still open`)
})
step(
  'listener',
  async () => {
    // The proxy learns of the 503 at its next health check. Closed before that, its requests dial a container that is gone.
    if (server !== undefined) await Bun.sleep(Math.max(0, lingerUntil - Date.now()))
    await server?.close(left())
  },
  // The linger is a planned wait: the step is slow only when it takes longer.
  { expectedMs: env.drainLingerMs + 500 },
)

const api = await bootApi(lifecycle, env, {
  now: Date.now,
  telemetry,
  health: lifecycle.health,
})
server = await lifecycle.boot('listener', () => serveBun(api))
telemetry.server.observeLoad(server.runtime.stats)

if (api.spa === undefined)
  console.warn(
    `no room app at ${env.roomAppDir}: /room answers 404 (build it with bun run --filter @fpp/room build)`,
  )
// The origins stand here because a wrong ALLOWED_ORIGINS refuses every socket without a line of its own.
console.log(
  `fpp api ${env.version} (${env.commit}) on port ${server.port}, origins ${env.origins.join(', ')}`,
)
