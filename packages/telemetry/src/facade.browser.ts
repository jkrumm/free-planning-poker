/**
 * The browser's facades. `track` calls `window.umami.track` when Umami's script is present and does nothing
 * otherwise, so the room and the site run the same code with and without it (no cookie, no banner: invariant 10).
 * `createBrowserTelemetry` records errors and connection state changes as OTLP logs and sends them to the API's
 * `/api/otel` (docs/v9/ARCHITECTURE.md, Measurement): batched, with `fetch` keepalive, under a session id that lives
 * in memory for one page load. A small exporter in place of OpenTelemetry's web SDK, which weighs 13.8 kB gzipped.
 */
import { ATTR, EVENT, NAMESPACE, RESOURCE, SERVICE, type Severity } from './names.ts'
import { type BrowserRecord, logsPayload } from './otlp.ts'
import { framesOf, typeOf } from './scrub.ts'
import type { UmamiData, UmamiEvent } from './umami.ts'

type UmamiScript = { readonly track: (event: string, data?: Record<string, unknown>) => unknown }

export function track<E extends UmamiEvent>(event: E, data: UmamiData<E>): void {
  const script = (globalThis as { umami?: UmamiScript }).umami
  if (typeof script?.track !== 'function') return
  try {
    script.track(event, { ...data })
  } catch {
    // Measurement never breaks the product.
  }
}

/** How long a record waits for company. */
const BATCH_AFTER_MS = 2000
/** Records in one request: with the longest stacks it stays under the route's limit and keepalive's 64 KiB. */
const BATCH_RECORDS = 6
/** A page that throws in a loop reports this many errors and no more. */
const MAX_ERRORS = 50

export type BrowserRequest = {
  readonly method: 'POST'
  readonly headers: Record<string, string>
  readonly body: string
  readonly keepalive: true
}

export type BrowserTelemetryOptions = {
  /** `/api/otel` on the page's origin; undefined, nothing is recorded and nothing is sent. */
  readonly endpoint: string | undefined
  readonly fetch: (url: string, init: BrowserRequest) => Promise<unknown>
  readonly now: () => number
  readonly schedule: (run: () => void, ms: number) => void
}

export type ConnectionChange = {
  readonly from: string
  readonly to: string
  /** The last close, null before any; 1006 is a state like any other and no error. */
  readonly closeCode: number | null
  /** The own seat's index, once the room has sent it. */
  readonly seat?: number | undefined
  /** The trace id of the room command the change followed, where one waits for its answer. */
  readonly traceId?: string | undefined
}

export type BrowserTelemetry = {
  /** Captures an exception once, at a boundary: its type and frames, never its message. */
  readonly recordError: (
    error: unknown,
    at: { readonly component: string; readonly action: string },
    severity: Severity,
  ) => void
  readonly connection: (change: ConnectionChange) => void
  /** Sends what waits, now. */
  readonly flush: () => void
}

export function createBrowserTelemetry(options: BrowserTelemetryOptions): BrowserTelemetry {
  const { endpoint } = options
  const queue: BrowserRecord[] = []
  const seen = new WeakSet<object>()
  let errors = 0
  let waiting = false
  let session: string | undefined

  function flush() {
    waiting = false
    if (endpoint === undefined) return
    while (queue.length > 0) {
      const body = logsPayload(
        queue.splice(0, BATCH_RECORDS),
        { [RESOURCE.SERVICE_NAME]: SERVICE.room, [RESOURCE.SERVICE_NAMESPACE]: NAMESPACE },
        SERVICE.room,
      )
      // A failed send is dropped: a rejection here would be recorded, sent and fail again.
      try {
        options
          .fetch(endpoint, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body,
            keepalive: true,
          })
          .catch(() => {})
      } catch {
        // Measurement never breaks the product.
      }
    }
  }

  function add(
    severity: Severity,
    body: string,
    attributes: BrowserRecord['attributes'],
    traceId?: string,
  ) {
    // Made on the first record: a page served over plain HTTP has no randomUUID and sends nothing.
    session ??= crypto.randomUUID()
    queue.push({
      time: options.now(),
      severity,
      body,
      attributes: {
        ...attributes,
        [ATTR.SESSION_ID]: session,
      },
      ...(traceId === undefined ? {} : { traceId }),
    })
    if (waiting) return
    waiting = true
    options.schedule(flush, BATCH_AFTER_MS)
  }

  return {
    recordError(error, at, severity) {
      if (endpoint === undefined || errors >= MAX_ERRORS) return
      try {
        if (typeof error === 'object' && error !== null) {
          if (seen.has(error)) return
          seen.add(error)
        }
        errors += 1
        const frames = error instanceof Error ? framesOf(error) : ''
        add(severity, `${at.component} ${at.action} failed`, {
          [ATTR.COMPONENT]: at.component,
          [ATTR.ACTION]: at.action,
          [ATTR.SEVERITY]: severity,
          [ATTR.EXCEPTION_TYPE]: typeOf(error),
          ...(frames === '' ? {} : { [ATTR.EXCEPTION_STACKTRACE]: frames }),
        })
      } catch {
        // Measurement never breaks the product.
      }
    },
    connection(change) {
      if (endpoint === undefined) return
      try {
        add(
          'low',
          `${EVENT.CONNECTION_CHANGED} ${change.from} ${change.to}`,
          {
            [ATTR.EVENT_NAME]: EVENT.CONNECTION_CHANGED,
            [ATTR.CONNECTION_FROM]: change.from,
            [ATTR.CONNECTION_TO]: change.to,
            ...(change.closeCode === null ? {} : { [ATTR.CLOSE_CODE]: change.closeCode }),
            ...(change.seat === undefined ? {} : { [ATTR.SEAT_INDEX]: change.seat }),
          },
          change.traceId,
        )
      } catch {
        // Measurement never breaks the product.
      }
    },
    flush,
  }
}
