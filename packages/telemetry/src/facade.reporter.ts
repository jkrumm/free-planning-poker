/**
 * The browser's error reporter. `createBrowserTelemetry` records errors and connection state changes as OTLP logs and
 * sends them to the API's `/api/otel` (docs/v9/ARCHITECTURE.md, Measurement): batched, with `fetch` keepalive, under a
 * session id that lives in memory for one page load, with the tab's build and route pattern. A small exporter in place
 * of OpenTelemetry's web SDK, which weighs 13.8 kB gzipped. `reportGlobal` reads the two global error events.
 */
import { ATTR, EVENT, NAMESPACE, RESOURCE, type SERVICE, type Severity } from './names.ts'
import { type BrowserRecord, logsPayload } from './otlp.ts'
import { causeOf, framesOf, typeOf } from './scrub.ts'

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
  /** `navigator.webdriver`: a browser that software drives, a test or a probe, records and sends nothing. */
  readonly automated?: boolean
  /** The app that reports: the room, or a page of the site. */
  readonly service: typeof SERVICE.room | typeof SERVICE.site
  /** The commit this tab's files were built from; a longer hash is cut, none or an empty one is left out. */
  readonly build: string | undefined
  /** The route pattern of the page as it is now (`routeOf`), never its path. */
  readonly route: () => string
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
  const { service } = options
  // A test or a probe is no visitor: its failures are its own run's, and would count as two visitors' in the alert.
  const endpoint = options.automated === true ? undefined : options.endpoint
  const build = options.build?.slice(0, 7)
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
        { [RESOURCE.SERVICE_NAME]: service, [RESOURCE.SERVICE_NAMESPACE]: NAMESPACE },
        service,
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
        [ATTR.ROUTE]: options.route(),
        ...(build ? { [ATTR.BUILD]: build } : {}),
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
          ...(frames === ''
            ? { [ATTR.ERROR_CAUSE]: causeOf(error) }
            : { [ATTR.EXCEPTION_STACKTRACE]: frames }),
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

// `webkit-masked-url` is how Safari names an extension's script.
const EXTENSION_URL =
  /(chrome-extension|moz-extension|safari-extension|safari-web-extension|webkit-masked-url):\/\//
// A line that ends in a line and column is a frame, in V8's, Gecko's and WebKit's format alike. A message line is not.
const LOCATED_FRAME = /:\d+:\d+\)?\s*$/

/**
 * A visitor's extension runs in the page, so its failures reach these handlers. True only when every located frame is
 * an extension's: one frame of ours, or no location at all, is still recorded.
 */
function fromExtension(error: unknown, filename = ''): boolean {
  const stack = (error as { readonly stack?: unknown } | null | undefined)?.stack
  const frames =
    typeof stack === 'string' ? stack.split('\n').filter((line) => LOCATED_FRAME.test(line)) : []
  return frames.length > 0
    ? frames.every((frame) => EXTENSION_URL.test(frame))
    : EXTENSION_URL.test(filename)
}

/** Records what an `error` or `unhandledrejection` event of the page carries. */
export function reportGlobal(event: Event, telemetry: BrowserTelemetry): void {
  if (event.type === 'unhandledrejection') {
    const { reason } = event as Event & { readonly reason?: unknown }
    if (fromExtension(reason)) return
    telemetry.recordError(reason, { component: 'window', action: 'unhandledrejection' }, 'medium')
    return
  }
  // A script of another origin or a browser's own notice carries no error: there is nothing to report about it.
  const { error, filename } = event as Event & {
    readonly error?: unknown
    readonly filename?: string
  }
  if (error === null || error === undefined || fromExtension(error, filename)) return
  telemetry.recordError(error, { component: 'window', action: 'error' }, 'high')
}
