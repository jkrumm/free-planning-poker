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

/** The HTTP API under `/api`. Everything it needs arrives as an argument; it reads no environment. */
export function createApp(deps: {
  readonly build: BuildInfo
  readonly rooms: RoomsApi
  readonly stats: StatsApi
  readonly messages: MessagesApi
  readonly browserLogs: BrowserLogsApi
  /** `ALLOWED_ORIGINS`: the origins whose pages may post a message or their telemetry. */
  readonly origins: ReadonlySet<string>
  /** The client a request comes from, for the limits on messages and telemetry. */
  readonly client: (request: Request) => string
  /**
   * basalt-server's health report: `draining` once the process got SIGTERM and hands its rooms on, answered 503 so the
   * proxy stops routing here (docs/v9/ARCHITECTURE.md, Server).
   */
  readonly health: () => Promise<HealthReport>
}) {
  return new Elysia({ prefix: '/api' })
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
    .get('/version', { response: t.Object({ version: t.String(), commit: t.String() }) }, () => ({
      version: deps.build.version,
      commit: deps.build.commit,
    }))
    .use(roomRoutes(deps.rooms))
    .use(historyRoutes(deps.rooms))
    .use(statsRoutes(deps.stats))
    .use(messageRoutes({ api: deps.messages, origins: deps.origins, client: deps.client }))
    .use(otelRoutes({ api: deps.browserLogs, origins: deps.origins, client: deps.client }))
}

/** The API's type for Eden (`treaty<App>`): what a client imports from `@fpp/api/app`, types only. */
export type App = ReturnType<typeof createApp>
