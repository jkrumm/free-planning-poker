import { createLifecycle } from 'basalt-server/lifecycle'
import { startTelemetry } from 'basalt-server/telemetry'
import { composeApi } from './app/compose.ts'
import { migrateOnStart } from './db/client.ts'
import { parseEnv } from './env.ts'
import { createApiTelemetry, telemetryOptions } from './telemetry.ts'
import { serveBun } from './ws/bun.transport.ts'
import { DRAIN_DEADLINE_MS } from './ws/edge.ts'

// basalt-server's lifecycle owns the signals, a failed boot step, the drain and the process's exit.
const lifecycle = createLifecycle({ version: process.env['GIT_SHA'] })
const env = await lifecycle.boot('environment', () => parseEnv(process.env))
// The providers come first: an instrument made before them stays silent.
const options = telemetryOptions(env)
const exported =
  options === undefined
    ? undefined
    : await lifecycle.boot('telemetry', () => startTelemetry(options))
const telemetry = createApiTelemetry(env, { lines: (line) => console.error(line) })
if (env.migrateOnStart)
  await lifecycle.boot('migrations', () =>
    migrateOnStart({ url: env.databaseUrl, migrationsFolder: env.migrationsDir }),
  )
const api = await lifecycle.boot('composition', () => composeApi(env, { now: Date.now, telemetry }))
const server = await lifecycle.boot('listener', () => serveBun(api.options))
telemetry.server.observeLoad(server.runtime.stats)

/**
 * The drain on SIGTERM (docs/v9/ARCHITECTURE.md, Server: Ownership and handoff): health answers 503, every socket
 * closes with 4002 and every room is written and given up for the next process, then the pool closes after the last
 * writes' `FLUSH_WAIT`, and telemetry is sent last.
 */
lifecycle.onDrain('rooms', async () => {
  try {
    api.drain()
    await server.stop(DRAIN_DEADLINE_MS)
    await api.close()
  } catch (error) {
    telemetry.server.recordError(error, { component: 'api', action: 'shutdown' }, 'high')
    throw error
  }
})
lifecycle.onDrain('telemetry', () => exported?.shutdown())

if (api.options.spa === undefined)
  console.warn(
    `no room app at ${env.roomAppDir}: /room answers 404 (build it with bun run --filter @fpp/room build)`,
  )
console.log(`fpp api ${env.version} (${env.commit}) on port ${server.port}`)
