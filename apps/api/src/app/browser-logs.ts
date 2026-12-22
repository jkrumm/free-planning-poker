/**
 * What `POST /api/otel` does behind its route: the limits per client and over all, and the send to the collector as
 * the service `fpp-room` or `fpp-site`. The resource is written here, whatever the browser sent; its version is the
 * build of the tab that sent, never this server's, so an old tab's error blames no new release. With no collector
 * configured the records are dropped.
 */
import { ATTR, NAMESPACE, RESOURCE, SERVICE, type Environment } from '@fpp/telemetry/names'
import { logsPayload, type BrowserRecord } from '@fpp/telemetry/otlp'
import { browserOf } from '@fpp/telemetry/page'
import { createOtlpSender } from 'basalt-server/telemetry'
import type { BrowserLogsApi } from '../http/otel.ts'
import { createRateLimit } from './rate-limit.ts'

/** Requests within 10 minutes: a team behind one address reconnects together after a deploy. */
const PER_CLIENT = 120
const OVERALL = 3000

/** How long the collector may take. */
const SEND_TIMEOUT_MS = 3000

export function createBrowserLogs(options: {
  /** The collector's base URL (`OTEL_EXPORTER_OTLP_ENDPOINT`); unset, nothing is sent. */
  readonly collector: string | undefined
  readonly environment: Environment
  readonly now: () => number
  readonly failed: (error: unknown) => void
}): BrowserLogsApi {
  const limit = createRateLimit({ now: options.now, perClient: PER_CLIENT, overall: OVERALL })
  const sender = createOtlpSender({
    endpoint: options.collector,
    timeoutMs: SEND_TIMEOUT_MS,
    maxInFlight: 16,
  })
  /** One request is one tab's: its first record names the app and the build of all of them. */
  const payload = (records: readonly BrowserRecord[], userAgent: string): string => {
    const service = records[0]?.service ?? SERVICE.room
    const build = records[0]?.attributes[ATTR.BUILD]
    const { family, major } = browserOf(userAgent)
    const browser = {
      [ATTR.BROWSER_FAMILY]: family,
      ...(major === undefined ? {} : { [ATTR.BROWSER_MAJOR]: major }),
    }
    return logsPayload(
      records.map((record) => ({ ...record, attributes: { ...record.attributes, ...browser } })),
      {
        [RESOURCE.SERVICE_NAME]: service,
        [RESOURCE.SERVICE_NAMESPACE]: NAMESPACE,
        [RESOURCE.ENVIRONMENT]: options.environment,
        ...(typeof build === 'string' ? { [RESOURCE.SERVICE_VERSION]: build } : {}),
      },
      service,
    )
  }
  return {
    take: limit.take,
    now: options.now,
    forward: (records: readonly BrowserRecord[], userAgent: string) =>
      sender
        .send({
          signal: 'logs',
          encoding: 'json',
          body: payload(records, userAgent),
        })
        .then((result) => {
          if (result.outcome === 'accepted' || result.outcome === 'disabled') return undefined
          if (result.outcome === 'refused') {
            options.failed(new Error(`the collector answered ${result.status}`))
          } else if (result.outcome === 'timeout' || result.outcome === 'unreachable') {
            options.failed(new Error(`the collector was ${result.outcome}: ${result.error}`))
          } else {
            options.failed(new Error(`the collector send was ${result.outcome}`))
          }
          return undefined
        }),
  }
}
