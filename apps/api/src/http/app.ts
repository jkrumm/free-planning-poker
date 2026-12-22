import { createErrorProblem } from 'basalt-server/effect'
import { requestSpan } from 'basalt-server/elysia'
import type { HealthReport } from 'basalt-server/lifecycle'
import { Elysia, t } from 'elysia'
import { historyRoutes } from './history.ts'
import { type MessagesApi, messageRoutes } from './messages.ts'
import { type BrowserLogsApi, otelRoutes } from './otel.ts'
import { type RoomsApi, roomRoutes } from './rooms.ts'
import { type StatsApi, statsRoutes } from './stats.ts'

export type BuildInfo = {
  readonly version: string
  readonly commit: string
}

/** What the probe of Postgres finds. `degraded`: Postgres is away; rooms play on from memory and their writes wait. */
export type Health = 'ok' | 'degraded'

const REPORT = { version: t.String(), reasons: t.Array(t.String()) }

/** basalt-server's problem documents; no route fails with a tagged error, so there is none to name. */
const problemOf = createErrorProblem<never>({})

/** The HTTP API under `/api`. Everything it needs arrives as an argument; it reads no environment. */
export function createApp(deps: {
  readonly build: BuildInfo
  readonly rooms: RoomsApi
  readonly stats: StatsApi
  readonly messages: MessagesApi
  readonly browserLogs: BrowserLogsApi
  /** `ALLOWED_ORIGINS`: the origins whose pages may post a message or their telemetry. */
  readonly origins: ReadonlySet<string>
  /** The client a request comes from, for the limits on rooms, messages and telemetry. */
  readonly client: (request: Request) => string | null
  /**
   * basalt-server's health report: `draining` once the process got SIGTERM and hands its rooms on, answered 503 so the
   * proxy stops routing here (docs/v9/ARCHITECTURE.md, Server).
   */
  readonly health: () => Promise<HealthReport>
  /** Records an exception thrown in a route: a bug, as every failure a caller can act on is a typed response. */
  readonly failed: (error: unknown) => void
}) {
  return new Elysia({ prefix: '/api' })
    .use(requestSpan({ ignorePaths: ['/api/health'] }))
    .onError(({ error }) => {
      // A client's mistake keeps the answer its route or Elysia gives it; `failed` is called for a server error only.
      const problem = problemOf(error, deps.failed)
      return problem.status >= 500 ? problem : undefined
    })
    .get(
      '/health',
      {
        response: {
          200: t.Object({ status: t.Union([t.Literal('ok'), t.Literal('degraded')]), ...REPORT }),
          503: t.Object({ status: t.Literal('draining'), ...REPORT }),
        },
      },
      async ({ status }) => {
        const { status: state, version, reasons } = await deps.health()
        if (state === 'draining')
          return status(503, { status: state, version, reasons: [...reasons] })
        return status(200, { status: state, version, reasons: [...reasons] })
      },
    )
    .head('/health', { detail: { hide: true } }, async () => {
      const { status: state } = await deps.health()
      return new Response(null, { status: state === 'draining' ? 503 : 200 })
    })
    .get('/version', { response: t.Object({ version: t.String(), commit: t.String() }) }, () => ({
      version: deps.build.version,
      commit: deps.build.commit,
    }))
    .use(roomRoutes(deps.rooms, deps.client))
    .use(historyRoutes(deps.rooms))
    .use(statsRoutes(deps.stats))
    .use(messageRoutes({ api: deps.messages, origins: deps.origins, client: deps.client }))
    .use(otelRoutes({ api: deps.browserLogs, origins: deps.origins, client: deps.client }))
}

/** The API's type for Eden (`treaty<App>`): what a client imports from `@fpp/api/app`, types only. */
export type App = ReturnType<typeof createApp>
