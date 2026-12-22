/**
 * `POST /api/otel`: the browser telemetry of the room and the site as OTLP/HTTP JSON logs (docs/v9/ARCHITECTURE.md, Measurement). The
 * body is read here, up to its limit, and only what `readLogs` understands goes on. What happens to it lives behind
 * `BrowserLogsApi`, which the composition root implements. A body is never logged.
 */
import { LOG_LIMITS, readLogs, type BrowserRecord } from '@fpp/telemetry/otlp'
import { Elysia } from 'elysia'
import { foreignTo } from './messages.ts'

export type BrowserLogsApi = {
  /** Seconds until the client may send again, or undefined and the request is counted. */
  readonly take: (client: string | null) => number | undefined
  readonly now: () => number
  readonly forward: (records: readonly BrowserRecord[], userAgent: string) => Promise<void>
}

type Deps = {
  readonly api: BrowserLogsApi
  /** `ALLOWED_ORIGINS`: the one list the socket checks too. */
  readonly origins: ReadonlySet<string>
  readonly client: (request: Request) => string | null
}

export function otelRoutes({ api, origins, client }: Deps) {
  const foreign = foreignTo(origins)
  return new Elysia().post(
    '/otel',
    { parse: 'none', detail: { hide: true } },
    async ({ request, set, status }) => {
      if (foreign(request)) return status(403, { error: 'forbidden_origin' as const })
      const retryAfter = api.take(client(request))
      if (retryAfter !== undefined) {
        set.headers['retry-after'] = String(retryAfter)
        return status(429, { error: 'rate_limited' as const })
      }
      const body = await request.arrayBuffer()
      if (body.byteLength > LOG_LIMITS.bytes) return status(413, { error: 'too_large' as const })
      const records = readLogs(new TextDecoder().decode(body), api.now())
      if (records === undefined) return status(400, { error: 'invalid_body' as const })
      await api.forward(records, request.headers.get('user-agent') ?? '')
      return new Response(null, { status: 204 })
    },
  )
}
