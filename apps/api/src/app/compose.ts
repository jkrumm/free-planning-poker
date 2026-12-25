/**
 * The composition root (docs/v9/ARCHITECTURE.md, Server): what `main.ts` serves, from the parsed environment, as one
 * layer on basalt-server's database. The adapters on the pool and the three jobs are acquired in order and released in
 * reverse when the runtime is disposed: the jobs stop, the writes still waiting get `FLUSH_WAIT` to land, then the
 * pool closes.
 */
import type { RoomRuntime } from '@fpp/room-core/server'
import { EVENT, SPAN } from '@fpp/telemetry/names'
import { HttpClientLive, bootRuntime } from 'basalt-server/effect'
import { loggingLayer, tracingLayer } from 'basalt-server/effect/tracing'
import { createHealth, type Health, type Lifecycle } from 'basalt-server/lifecycle'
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
import { umamiJob } from '../jobs/umami.ts'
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
   * The lifecycle's health, which turns `draining` on SIGTERM; the route sets Postgres's reason on it. A test that
   * passes none gets one of its own.
   */
  readonly health?: Health
}

/** The reason `/api/health` names while Postgres is away. */
const POSTGRES_AWAY = 'postgres_unreachable'

const compose = (env: Env, deps: Deps, health: Health) =>
  Effect.gen(function* () {
    const now = () => toDate(deps.now())
    const { server, port: telemetry } = deps.telemetry
    const failed = (component: string, action: string) => (error: unknown) =>
      server.recordError(error, { component, action }, 'high')
    const run = yield* makeRun
    const scope = yield* Effect.scope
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
        Effect.withSpan(SPAN.SHUTDOWN_FLUSH, { root: true }),
      ),
    )
    yield* Layer.build(expiryJob({ now, failed: failed('expiry', 'sweep') }))
    yield* Layer.build(
      rollupJob({ now, record: server.recordEvent, failed: failed('rollup', 'tick') }),
    )
    if (env.umami === undefined) yield* Effect.logInfo('no Umami key: the traffic job does not run')
    else yield* Layer.build(umamiJob({ now, umami: env.umami, failed: failed('umami', 'read') }))
    const clock = timerClock({
      now: deps.now,
      failed: (error) => telemetry.failure(error, { action: 'timer' }),
    })
    yield* Effect.addFinalizer(() => Effect.sync(() => clock.stop()))

    let runtime: RoomRuntime | undefined
    // What the last probe found, so an outage records one event when it starts and one when it ends.
    let postgresAway = false
    const probed = (away: boolean) => {
      if (away !== postgresAway)
        server.recordEvent(away ? EVENT.HEALTH_DEGRADED : EVENT.HEALTH_RESTORED)
      postgresAway = away
      health.setReason('postgres', away ? POSTGRES_AWAY : null)
      return health.report()
    }
    const rooms = postgresRooms({
      run,
      scope,
      ids: systemIds,
      now,
      runtime: () => runtime,
      exhausted: () =>
        server.recordError(
          Object.assign(new Error('no free room number'), { name: 'RoomNumbersExhausted' }),
          { component: 'rooms', action: 'create' },
          'high',
        ),
      failed: failed('rooms', 'route'),
    })
    const tablesOpen = () => runtime?.stats().rooms ?? 0
    yield* Layer.build(tablesOpenJob({ now, tablesOpen, failed: failed('tables-open', 'sample') }))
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
      now: deps.now,
      failed: (error) =>
        server.recordError(error, { component: 'browser-logs', action: 'forward' }, 'medium'),
    })
    const origins = new Set(env.origins)
    const spa = createSpa(env.roomAppDir, env.origins[0])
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
          failed: failed('http', 'request'),
          health: () =>
            health.report().status === 'draining'
              ? Promise.resolve(health.report())
              : rooms.health().then((postgres) => probed(postgres !== 'ok')),
        })
      },
      rooms: rooms.directory,
      ports: { clock, ids: systemIds, secrets: systemSecrets, store, history, telemetry },
      runtime: { build: env.version },
    }
    return options
  })

/**
 * Effect's side of the telemetry `main.ts` started, so it is built after that. `dropLogErrorMessages` in
 * `src/telemetry.ts` takes every error's message off the log records.
 */
export const effectTelemetryLayer = Layer.merge(tracingLayer, loggingLayer)

/** The room server's options on Postgres, with the pool, the transactions and the telemetry they need. */
export const apiLayer = (env: Env, deps: Deps) => {
  const health = deps.health ?? createHealth(env.commit)
  return Layer.effect(ApiOptions, compose(env, deps, health)).pipe(
    Layer.provideMerge(databaseLayer({ url: env.databaseUrl })),
    Layer.provideMerge(HttpClientLive({ key: 'fpp-upstreams', retries: 0 })),
    Layer.provideMerge(effectTelemetryLayer),
  )
}

/**
 * Builds the layer as a boot step (a service that cannot be acquired fails the boot) and disposes it as a drain step:
 * the jobs stop, the writes still in flight land, the pool closes. Steps run in registration order, so register the
 * ones that must run before it first.
 */
export const bootApi = (
  lifecycle: Pick<Lifecycle, 'boot' | 'onDrain' | 'health'>,
  env: Env,
  deps: Deps,
): Promise<RoomServerOptions> =>
  bootRuntime(lifecycle, apiLayer(env, deps)).then((runtime) =>
    runtime.runPromise(Effect.service(ApiOptions)),
  )
