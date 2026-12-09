/**
 * The composition root (docs/v9/ARCHITECTURE.md, Server): what `main.ts` serves, from the parsed environment, as one
 * layer on basalt-server's database. The adapters on the pool and the three jobs are acquired in order and released in
 * reverse when the runtime is disposed: the jobs stop, the writes still waiting get `FLUSH_WAIT` to land, then the
 * pool closes.
 */
import type { RoomRuntime } from '@fpp/room-core/server'
import { HttpClientLive, tracingLayer } from 'basalt-server/effect'
import { createHealth, type Health } from 'basalt-server/lifecycle'
import * as Context from 'effect/Context'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'
import { toDate } from '../core/time.ts'
import { databaseLayer } from '../db/client.ts'
import { postgresHistory } from '../db/history.ts'
import { makeRun } from '../db/run.ts'
import { postgresStore } from '../db/store.ts'
import type { Env } from '../env.ts'
import { createApp } from '../http/app.ts'
import { createSpa } from '../http/spa.ts'
import { clientOf } from '../ws/edge.ts'
import { expiryJob } from '../jobs/expiry.ts'
import { rollupJob } from '../jobs/rollup.ts'
import { tablesOpenJob } from '../jobs/tables-open.ts'
import type { ApiTelemetry } from '../telemetry.ts'
import { timerClock } from '../ws/clock.ts'
import type { RoomServerOptions } from '../ws/edge.ts'
import { createBrowserLogs } from './browser-logs.ts'
import { makeMessages } from './messages.ts'
import { postgresRooms } from './rooms.ts'
import { postgresStats } from './stats.ts'
import { systemIds, systemSecrets } from './system.ts'

/** How long closing the runtime waits for snapshot and history writes still in flight. */
const FLUSH_WAIT = '5 seconds'

/** What the listener is built from: the room server's options on Postgres. */
export class ApiOptions extends Context.Service<ApiOptions, RoomServerOptions>()(
  'fpp/ApiOptions',
) {}

export type Deps = {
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
    const now = () => toDate(deps.now())
    const { server, port: telemetry } = deps.telemetry
    const failed = (component: string, action: string) => (error: unknown) =>
      server.recordError(error, { component, action }, 'high')
    const run = yield* makeRun
    const store = postgresStore({ run, owner: crypto.randomUUID(), now })
    const history = postgresHistory({ run, visitorKey: env.visitorKey, now })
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
    yield* Effect.forkScoped(expiryJob({ now, failed: failed('expiry', 'sweep') }))
    yield* Effect.forkScoped(rollupJob({ now, failed: failed('rollup', 'tick') }))
    const clock = timerClock({
      now: deps.now,
      failed: (error) => telemetry.failure(error, { action: 'timer' }),
    })
    yield* Effect.addFinalizer(() => Effect.sync(() => clock.stop()))

    let runtime: RoomRuntime | undefined
    const rooms = postgresRooms({
      run,
      ids: systemIds,
      now,
      runtime: () => runtime,
      exhausted: server.numbersExhausted,
      failed: failed('rooms', 'route'),
    })
    const tablesOpen = () => runtime?.stats().rooms ?? 0
    yield* Effect.forkScoped(
      tablesOpenJob({ now, tablesOpen, failed: failed('tables-open', 'sample') }),
    )
    const stats = postgresStats({
      run,
      now,
      tablesOpen,
      failed: failed('stats', 'read'),
    })
    const messages = yield* makeMessages({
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
          health: () =>
            health.report().status === 'draining'
              ? Promise.resolve(health.report())
              : rooms.health().then((postgres) => {
                  health.setReason('postgres', postgres === 'ok' ? null : POSTGRES_AWAY)
                  return health.report()
                }),
        })
      },
      rooms: rooms.directory,
      ports: { clock, ids: systemIds, secrets: systemSecrets, store, history, telemetry },
      runtime: { build: env.version },
    }
    return options
  })

/** The room server's options on Postgres, with the pool, the transactions and the tracing they need. */
export const apiLayer = (env: Env, deps: Deps) => {
  const health = deps.health ?? createHealth(env.commit)
  return Layer.effect(ApiOptions, compose(env, deps, health)).pipe(
    Layer.provideMerge(databaseLayer({ url: env.databaseUrl })),
    Layer.provideMerge(HttpClientLive({ key: 'fpp-upstreams', retries: 0 })),
    Layer.provideMerge(tracingLayer),
  )
}
