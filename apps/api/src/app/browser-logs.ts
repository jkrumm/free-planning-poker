/**
 * What `POST /api/otel` does behind its route: the limits per client and over all, and the send to the collector as
 * the service `fpp-room`. The resource is written here, whatever the browser sent. With no collector configured the
 * records are dropped.
 */
import { NAMESPACE, RESOURCE, SERVICE, type Environment } from '@fpp/telemetry/names'
import { logsPayload, type BrowserRecord } from '@fpp/telemetry/otlp'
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
  /** The commit this server runs, where it knows it. */
  readonly version: string | undefined
  readonly now: () => number
  readonly failed: (error: unknown) => void
}): BrowserLogsApi {
  const limit = createRateLimit({ now: options.now, perClient: PER_CLIENT, overall: OVERALL })
  const sender = createOtlpSender({
    endpoint: options.collector,
    timeoutMs: SEND_TIMEOUT_MS,
    maxInFlight: 16,
  })
  const resource = {
    [RESOURCE.SERVICE_NAME]: SERVICE.room,
    [RESOURCE.SERVICE_NAMESPACE]: NAMESPACE,
    [RESOURCE.ENVIRONMENT]: options.environment,
    ...(options.version === undefined ? {} : { [RESOURCE.SERVICE_VERSION]: options.version }),
  }
  return {
    take: limit.take,
    now: options.now,
    forward: (records: readonly BrowserRecord[]) =>
      sender
        .send({
          signal: 'logs',
          encoding: 'json',
          body: logsPayload(records, resource, SERVICE.room),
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
