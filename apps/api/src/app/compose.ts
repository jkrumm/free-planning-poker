/**
 * The composition root (docs/v9/ARCHITECTURE.md, Server): what `main.ts` serves, from the parsed environment. The
 * pool, the adapters on it and the jobs are acquired in one layer, built by basalt-server's `bootRuntime` as a boot
 * step and released in reverse as a drain step: the jobs stop, the writes still waiting get `FLUSH_WAIT` to land,
 * then the pool closes.
 */
import type { RoomRuntime } from '@fpp/room-core/server'
import { bootRuntime } from 'basalt-server/effect'
import { createHealth, type Health, type Lifecycle } from 'basalt-server/lifecycle'
import { Context, Effect, Layer } from 'effect'
import { postgresHistory } from '../db/history.ts'
import { acquireDatabase } from '../db/resilience.ts'
import { postgresStore } from '../db/store.ts'
import type { Env } from '../env.ts'
import { createApp } from '../http/app.ts'
import { clientOf } from '../ws/edge.ts'
import { createSpa } from '../http/spa.ts'
import { createBrowserLogs } from './browser-logs.ts'
import { expiryJob } from '../jobs/expiry.ts'
import { rollupJob } from '../jobs/rollup.ts'
import { tablesOpenJob } from '../jobs/tables-open.ts'
import type { ApiTelemetry } from '../telemetry.ts'
import { timerClock } from '../ws/clock.ts'
import type { RoomServerOptions } from '../ws/edge.ts'
import { createMessages } from './messages.ts'
import { postgresRooms } from './rooms.ts'
import { postgresStats } from './stats.ts'
import { systemIds, systemSecrets } from './system.ts'

/** How long closing the scope waits for snapshot and history writes still in flight. */
const FLUSH_WAIT = '5 seconds'

export type Api = {
  readonly options: RoomServerOptions
  /** Releases everything `composeApi` acquired, in reverse; the drain does it too. Safe to call twice. */
  readonly close: () => Promise<void>
}

/** The parts of the process lifecycle `bootRuntime` takes. */
type Booting = Pick<Lifecycle, 'boot' | 'onDrain' | 'health'>

type Deps = {
  readonly now: () => number
  readonly telemetry: ApiTelemetry
  /**
   * The process lifecycle: the composition is a boot step, its release a drain step, and `health` turns `draining`
   * on SIGTERM while the route sets Postgres's reason on it. A test that passes none gets a detached one: it boots
   * in place, drains nothing and reports its own health.
   */
  readonly lifecycle?: Booting
}

/** The room server's options, the one service of the composition layer. */
class ServerOptions extends Context.Service<ServerOptions, RoomServerOptions>()(
  'fpp/api/ServerOptions',
) {}

const detached = (version: string): Booting => ({
  health: createHealth(version),
  boot: async (_name, run) => run(),
  onDrain: () => {},
})

/**
 * The pool is released after the ordinary drain steps, which write the rooms to it first (like telemetry, a `last`
 * step). `bootRuntime` registers its step as an ordinary one, so the lifecycle it gets marks it `last`.
 */
const releasedLast = (lifecycle: Booting): Booting => ({
  ...lifecycle,
  onDrain: (name, run, options) => lifecycle.onDrain(name, run, { ...options, last: true }),
})

/** The reason `/api/health` names while Postgres is away. */
const POSTGRES_AWAY = 'postgres_unreachable'

const compose = (env: Env, deps: Deps, health: Health) =>
  Effect.gen(function* () {
    const now = () => new Date(deps.now())
    const { server, port: telemetry } = deps.telemetry
    const failed = (component: string, action: string) => (error: unknown) =>
      server.recordError(error, { component, action }, 'high')
    const database = yield* acquireDatabase({ url: env.databaseUrl })
    const store = postgresStore({ database, owner: crypto.randomUUID(), now })
    const history = postgresHistory({ database, visitorKey: env.visitorKey, now })
    yield* Effect.addFinalizer(() =>
      Effect.promise(() => Promise.all([store.idle(), history.idle()])).pipe(
        Effect.timeoutOrElse({ duration: FLUSH_WAIT, orElse: () => Effect.void }),
        Effect.ensuring(
          Effect.sync(() => {
            store.abort()
            history.abort()
          }),
        ),
      ),
    )
    yield* Effect.forkScoped(expiryJob({ database, now, failed: failed('expiry', 'sweep') }))
    yield* Effect.forkScoped(rollupJob({ database, now, failed: failed('rollup', 'tick') }))
    const clock = timerClock({
      now: deps.now,
      failed: (error) => telemetry.failure(error, { action: 'timer' }),
    })
    yield* Effect.addFinalizer(() => Effect.sync(() => clock.stop()))

    let runtime: RoomRuntime | undefined
    const rooms = postgresRooms({
      database,
      ids: systemIds,
      now,
      runtime: () => runtime,
      exhausted: server.numbersExhausted,
      failed: failed('rooms', 'route'),
    })
    const tablesOpen = () => runtime?.stats().rooms ?? 0
    yield* Effect.forkScoped(
      tablesOpenJob({ database, now, tablesOpen, failed: failed('tables-open', 'sample') }),
    )
    const stats = postgresStats({
      database,
      now,
      tablesOpen,
      failed: failed('stats', 'read'),
    })
    const messages = createMessages({
      gateway: env.emailGateway,
      door: env.feedbackDoor,
      now: deps.now,
      failed: (error, at) => server.recordError(error, at, 'high'),
    })
    const browserLogs = createBrowserLogs({
      collector: env.otlpEndpoint,
      environment: env.environment,
      version: env.commit === 'unknown' ? undefined : env.commit,
      now: deps.now,
      failed: (error) =>
        server.recordError(error, { component: 'browser-logs', action: 'forward' }, 'medium'),
    })
    const origins = new Set(env.origins)
    const spa = createSpa(env.roomAppDir)
    const options: RoomServerOptions = {
      port: env.port,
      ...(spa === undefined ? {} : { spa }),
      origins: env.origins,
      ...(env.clientIpHeader === undefined ? {} : { clientIpHeader: env.clientIpHeader }),
      http: (live) => {
        runtime = live
        return createApp({
          build: { version: env.version, commit: env.commit },
          rooms: rooms.api,
          stats,
          messages,
          browserLogs,
          origins,
          client: clientOf(env.clientIpHeader),
          health: async () => {
            if (health.report().status !== 'draining')
              health.setReason('postgres', (await rooms.health()) === 'ok' ? null : POSTGRES_AWAY)
            return health.report()
          },
        })
      },
      rooms: rooms.directory,
      ports: { clock, ids: systemIds, secrets: systemSecrets, store, history, telemetry },
      runtime: { build: env.version },
    }
    return options
  })

/** Builds the room server's options on Postgres. */
export async function composeApi(env: Env, deps: Deps): Promise<Api> {
  const lifecycle = deps.lifecycle ?? detached(env.commit)
  const runtime = await bootRuntime(
    releasedLast(lifecycle),
    Layer.effect(ServerOptions, compose(env, deps, lifecycle.health)),
    { name: 'composition' },
  )
  const options = Context.get(await runtime.context(), ServerOptions)
  return { options, close: () => runtime.dispose() }
}
