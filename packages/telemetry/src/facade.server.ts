/**
 * The API's telemetry calls under the estate's contract: spans, metrics and log records through the global OpenTelemetry
 * API, whose providers `startTelemetry` of basalt-server registers in the API's entry file (with the resource attributes
 * `service.namespace`, `deployment.environment.name`, `service.version`). This file builds no SDK; with no provider
 * registered every call does its work and records nothing, and no export is ever attempted.
 *
 * Nothing exported carries a vote value, a display name, a room name or slug, a topic title, a tracker key or an access
 * code: attribute keys are the `ATTR` registry's, a value is a count, an enum, a numeric room id or a seat index, and an
 * error is exported by its type and its stack frames, never its message (a database error's message holds the row).
 */
import {
  context,
  defaultTextMapGetter,
  logs,
  metrics as metricsApi,
  ROOT_CONTEXT,
  SeverityNumber,
  SpanStatusCode,
  trace,
  type Context,
} from '@opentelemetry/api'
import { W3CTraceContextPropagator } from '@opentelemetry/core'
import { framesOf } from './scrub.ts'
import {
  ATTR,
  EVENT,
  METRIC,
  SPAN,
  type AttrKey,
  type EventName,
  type ServiceName,
  type Severity,
} from './names.ts'

export type ServerTelemetryConfig = {
  readonly service: ServiceName
  /** A provider is registered: `startTelemetry` was given an endpoint. False, a command is not even timed. */
  readonly exporting: boolean
  /** One structured JSON line per warning or error, with the trace ids: the operator's view without a collector. */
  readonly lines?: (line: string) => void
}

/** A value a record may carry: a number, a boolean or an enum, under a key of the registry. */
export type Attrs = Partial<Record<AttrKey, string | number | boolean>>

export type CommandSpan = {
  readonly type: string
  /** The room's numeric id. */
  readonly room: string
  readonly seat: number
  readonly traceparent: string | undefined
}

export type CommandResult = { readonly ok: true } | { readonly ok: false; readonly reason: string }

/** The work outside a command that has a span of its own. */
export type ScopeKind = 'hello' | 'release' | 'hold'

export type ServerTelemetry = {
  readonly exporting: boolean
  /** Runs `run` inside a span that ends when its result settles; logs and database work it starts are children. */
  readonly scope: <T>(kind: ScopeKind, room: string, run: () => T) => T
  /** Runs one command inside its span, continued from the frame's `traceparent`; times it and counts a refusal. */
  readonly command: (info: CommandSpan, run: () => CommandResult) => void
  readonly fanout: (run: () => void) => void
  readonly rejected: (reason: string) => void
  readonly closed: (code: number) => void
  readonly resumed: () => void
  /** `POST /api/rooms` found no number it could take in its draws: the pool of numbers is running out. */
  readonly numbersExhausted: () => void
  readonly roomEnded: (seats: number) => void
  readonly handoff: (ms: number) => void
  /** Wires the two gauges to what the process holds now; sampled at each collection. */
  readonly observeLoad: (
    sample: () => { readonly connections: number; readonly rooms: number },
  ) => void
  /** Captures an exception once, at a boundary; a user mistake or a business conflict is no error. */
  readonly recordError: (
    error: unknown,
    at: { readonly component: string; readonly action: string },
    severity: Severity,
  ) => void
  /** A log-based domain event, typed by the registry. */
  readonly recordEvent: (name: EventName, attrs?: Attrs) => void
}

const SEVERITY = {
  low: { number: SeverityNumber.INFO, text: 'INFO' },
  medium: { number: SeverityNumber.WARN, text: 'WARN' },
  high: { number: SeverityNumber.ERROR, text: 'ERROR' },
  critical: { number: SeverityNumber.FATAL, text: 'FATAL' },
} as const satisfies Record<Severity, { number: SeverityNumber; text: string }>

const SCOPE_SPANS: Record<ScopeKind, string> = {
  hello: SPAN.HELLO,
  release: SPAN.ROOM_RELEASE,
  hold: SPAN.SEAT_HOLD,
}

/** The events that are not information: everything else is recorded as INFO. */
const EVENT_SEVERITY: Partial<Record<EventName, Severity>> = {
  [EVENT.HEALTH_DEGRADED]: 'high',
  [EVENT.ROOM_LOST]: 'medium',
  [EVENT.DAY_LOW]: 'medium',
}

const MS_BUCKETS = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2500]
const SEAT_BUCKETS = [1, 2, 3, 5, 8, 10, 15, 20]

/** What a finished span holds of an error: its status and the exception events a tracer recorded on it. */
type EndedSpan = {
  readonly status: { message?: string }
  readonly events: readonly { readonly attributes?: Record<string, unknown> }[]
}

/**
 * Takes the error's message off a finished span, in place: the status message and each exception event, whose stack
 * trace keeps its frames. A span processor runs it before the exporter, for the spans this file does not write (Effect's
 * records a failure with its message, and a database error's holds the row).
 */
export function dropErrorMessages(span: EndedSpan): void {
  delete span.status.message
  for (const { attributes } of span.events) {
    if (attributes === undefined) continue
    const stack = attributes[ATTR.EXCEPTION_STACKTRACE]
    const message = attributes[EXCEPTION_MESSAGE]
    delete attributes[EXCEPTION_MESSAGE]
    if (typeof stack !== 'string') continue
    attributes[ATTR.EXCEPTION_STACKTRACE] = framesOf({
      name: 'Error',
      message: typeof message === 'string' ? message : '',
      stack,
    })
  }
}

/** The semantic convention's key, which no signal of ours carries. */
const EXCEPTION_MESSAGE = 'exception.message'

const propagator = new W3CTraceContextPropagator()

export function createServerTelemetry(config: ServerTelemetryConfig): ServerTelemetry {
  const { exporting } = config
  // With no provider registered these are the API's no-ops: nothing is recorded and nothing is exported.
  const tracer = trace.getTracer(config.service)
  const meter = metricsApi.getMeter(config.service)
  const logger = logs.getLogger(config.service)

  const commandDuration = meter.createHistogram(METRIC.COMMAND_DURATION.name, {
    unit: METRIC.COMMAND_DURATION.unit,
    description: METRIC.COMMAND_DURATION.description,
    advice: { explicitBucketBoundaries: MS_BUCKETS },
  })
  const fanoutDuration = meter.createHistogram(METRIC.FANOUT_DURATION.name, {
    unit: METRIC.FANOUT_DURATION.unit,
    description: METRIC.FANOUT_DURATION.description,
    advice: { explicitBucketBoundaries: MS_BUCKETS },
  })
  const handoffDuration = meter.createHistogram(METRIC.HANDOFF_DURATION.name, {
    unit: METRIC.HANDOFF_DURATION.unit,
    description: METRIC.HANDOFF_DURATION.description,
    advice: { explicitBucketBoundaries: [100, 500, 1000, 2500, 5000, 10000, 20000] },
  })
  const roomSeats = meter.createHistogram(METRIC.ROOM_SEATS.name, {
    unit: METRIC.ROOM_SEATS.unit,
    description: METRIC.ROOM_SEATS.description,
    advice: { explicitBucketBoundaries: SEAT_BUCKETS },
  })
  const rejected = meter.createCounter(METRIC.COMMAND_REJECTED.name, {
    unit: METRIC.COMMAND_REJECTED.unit,
    description: METRIC.COMMAND_REJECTED.description,
  })
  const closed = meter.createCounter(METRIC.WS_CLOSED.name, {
    unit: METRIC.WS_CLOSED.unit,
    description: METRIC.WS_CLOSED.description,
  })
  const resumed = meter.createCounter(METRIC.WS_RESUMED.name, {
    unit: METRIC.WS_RESUMED.unit,
    description: METRIC.WS_RESUMED.description,
  })
  const exhausted = meter.createCounter(METRIC.NUMBERS_EXHAUSTED.name, {
    unit: METRIC.NUMBERS_EXHAUSTED.unit,
    description: METRIC.NUMBERS_EXHAUSTED.description,
  })
  const connections = meter.createObservableUpDownCounter(METRIC.CONNECTIONS_ACTIVE.name, {
    unit: METRIC.CONNECTIONS_ACTIVE.unit,
    description: METRIC.CONNECTIONS_ACTIVE.description,
  })
  const rooms = meter.createObservableUpDownCounter(METRIC.ROOMS_ACTIVE.name, {
    unit: METRIC.ROOMS_ACTIVE.unit,
    description: METRIC.ROOMS_ACTIVE.description,
  })

  /** The context of the command being run: the room loop is synchronous, so one variable holds it. */
  let active: Context | undefined

  function emit(
    severity: Severity,
    body: string,
    attributes: Record<string, string | number | boolean>,
  ) {
    const { number, text } = SEVERITY[severity]
    const at = active ?? context.active()
    logger.emit({ severityNumber: number, severityText: text, body, attributes, context: at })
    if (config.lines === undefined || number < SeverityNumber.WARN) return
    const span = trace.getSpanContext(at)
    config.lines(
      JSON.stringify({
        time: new Date().toISOString(),
        level: text.toLowerCase(),
        service: config.service,
        msg: body,
        ...(span === undefined ? {} : { trace_id: span.traceId, span_id: span.spanId }),
        ...attributes,
      }),
    )
  }

  function command(info: CommandSpan, run: () => CommandResult) {
    // Without an SDK there is nothing to continue or time: the command runs as it is.
    if (!exporting) return void run()
    const parent =
      info.traceparent === undefined
        ? ROOT_CONTEXT
        : propagator.extract(ROOT_CONTEXT, { traceparent: info.traceparent }, defaultTextMapGetter)
    const span = tracer.startSpan(
      SPAN.COMMAND,
      {
        attributes: {
          [ATTR.COMMAND_TYPE]: info.type,
          [ATTR.ROOM_ID]: info.room,
          [ATTR.SEAT_INDEX]: info.seat,
        },
      },
      parent,
    )
    const outer = active
    active = trace.setSpan(parent, span)
    const began = performance.now()
    let outcome = 'internal'
    try {
      const result = run()
      outcome = result.ok ? 'ack' : result.reason === 'internal' ? 'internal' : 'nack'
      if (!result.ok) {
        span.setAttribute(ATTR.NACK_REASON, result.reason)
        if (result.reason !== 'internal') rejected.add(1, { [ATTR.NACK_REASON]: result.reason })
      }
    } finally {
      active = outer
      span.setAttribute(ATTR.COMMAND_OUTCOME, outcome)
      if (outcome === 'internal') span.setStatus({ code: SpanStatusCode.ERROR })
      span.end()
      commandDuration.record(performance.now() - began, {
        [ATTR.COMMAND_TYPE]: info.type,
        [ATTR.COMMAND_OUTCOME]: outcome,
      })
    }
  }

  function scope<T>(kind: ScopeKind, room: string, run: () => T): T {
    if (!exporting) return run()
    const span = tracer.startSpan(
      SCOPE_SPANS[kind],
      { attributes: { [ATTR.ROOM_ID]: room } },
      context.active(),
    )
    const fail = () => span.setStatus({ code: SpanStatusCode.ERROR })
    let result: T
    try {
      result = context.with(trace.setSpan(context.active(), span), run)
    } catch (error) {
      fail()
      span.end()
      throw error
    }
    if (!(result instanceof Promise)) {
      span.end()
      return result
    }
    return result.then(
      (value: unknown) => {
        span.end()
        return value
      },
      (error: unknown) => {
        fail()
        span.end()
        throw error
      },
    ) as T
  }

  return {
    exporting,
    scope,
    command,
    fanout(run) {
      const began = performance.now()
      try {
        run()
      } finally {
        fanoutDuration.record(performance.now() - began)
      }
    },
    rejected: (reason) => rejected.add(1, { [ATTR.NACK_REASON]: reason }),
    closed: (code) => closed.add(1, { [ATTR.CLOSE_CODE]: String(code) }),
    resumed: () => resumed.add(1),
    numbersExhausted: () => exhausted.add(1),
    roomEnded: (seats) => roomSeats.record(seats),
    handoff: (ms) => handoffDuration.record(ms),
    observeLoad(sample) {
      connections.addCallback((result) => result.observe(sample().connections))
      rooms.addCallback((result) => result.observe(sample().rooms))
    },
    recordError(error, at, severity) {
      const attributes = {
        [ATTR.COMPONENT]: at.component,
        [ATTR.ACTION]: at.action,
        [ATTR.SEVERITY]: severity,
        [ATTR.EXCEPTION_TYPE]: error instanceof Error ? error.name : typeof error,
        ...(error instanceof Error ? { [ATTR.EXCEPTION_STACKTRACE]: framesOf(error) } : {}),
      }
      const span = trace.getSpan(active ?? context.active())
      if (span !== undefined && (severity === 'high' || severity === 'critical'))
        span.setStatus({ code: SpanStatusCode.ERROR })
      emit(severity, `${at.component} ${at.action} failed`, attributes)
    },
    recordEvent(name, attrs = {}) {
      const body = [name, ...Object.entries(attrs).map(([key, value]) => `${key}=${value}`)].join(
        ' ',
      )
      emit(EVENT_SEVERITY[name] ?? 'low', body, { ...attrs, [ATTR.EVENT_NAME]: name })
    },
  }
}
