/**
 * The API's telemetry: the options `startTelemetry` of basalt-server takes in `main.ts` (the service name `fpp-api` and
 * the estate's resource attributes), and the runtime's telemetry port mapped onto the facade of `@fpp/telemetry/server`
 * (docs/v9/ARCHITECTURE.md, Measurement). With no `OTEL_EXPORTER_OTLP_ENDPOINT` nothing is started and nothing is
 * exported. Every name comes from `@fpp/telemetry`.
 */
import type { RuntimeEvent, RuntimeTelemetry } from '@fpp/room-core/server'
import { EVENT, METRIC_LABELS, NAMESPACE, SERVICE, type EventName } from '@fpp/telemetry/names'
import {
  createServerTelemetry,
  dropErrorMessages,
  type ServerTelemetry,
} from '@fpp/telemetry/server'
import {
  dropLogErrorMessages,
  type SpanProcessor,
  type TelemetryOptions,
} from 'basalt-server/telemetry'
import type { Env } from './env.ts'

/** What a runtime event is called in telemetry. */
const EVENTS: Record<RuntimeEvent, EventName> = {
  room_loaded: EVENT.ROOM_LOADED,
  room_released: EVENT.ROOM_RELEASED,
  room_lost: EVENT.ROOM_LOST,
  round_revealed: EVENT.ROUND_REVEALED,
  seat_joined: EVENT.SEAT_JOINED,
  seat_left: EVENT.SEAT_LEFT,
  seat_kicked: EVENT.SEAT_KICKED,
  seat_reconnected: EVENT.SEAT_RECONNECTED,
}

/** First in line, so the exporter sees a span without its error's message. */
const scrubErrors: SpanProcessor = {
  onStart: () => {},
  onEnd: dropErrorMessages,
  forceFlush: () => Promise.resolve(),
  shutdown: () => Promise.resolve(),
}

export type ApiTelemetry = {
  readonly server: ServerTelemetry
  /** The port the room runtime reports through. */
  readonly port: RuntimeTelemetry
}

/**
 * What `startTelemetry` takes, or undefined with no endpoint: then nothing is started, because basalt-server checks the
 * resource before it looks at the endpoint, and a self-built image (`NODE_ENV=production`, no commit) would not boot.
 */
export function telemetryOptions(env: Env): TelemetryOptions | undefined {
  if (env.otlpEndpoint === undefined) return undefined
  return {
    serviceName: SERVICE.api,
    namespace: NAMESPACE,
    appEnv: env.environment,
    ...(env.commit === 'unknown' || env.commit === '' ? {} : { gitSha: env.commit }),
    hostName: '',
    endpoint: env.otlpEndpoint,
    spanProcessors: [scrubErrors],
    logRecordProcessors: [dropLogErrorMessages],
    metricLabels: METRIC_LABELS,
  }
}

export function createApiTelemetry(
  env: Env,
  options: {
    /** Where warnings and errors are written as JSON lines; `main.ts` gives stderr, nowhere by default. */
    readonly lines?: (line: string) => void
  } = {},
): ApiTelemetry {
  const server = createServerTelemetry({
    service: SERVICE.api,
    exporting: env.otlpEndpoint !== undefined,
    ...(options.lines === undefined ? {} : { lines: options.lines }),
  })
  const port: RuntimeTelemetry = {
    failure: (error, { action }) =>
      server.recordError(error, { component: 'room-runtime', action }, 'high'),
    closed: server.closed,
    command: server.command,
    scope: server.scope,
    fanout: server.fanout,
    rejected: server.rejected,
    resumed: server.resumed,
    event: (event) => server.recordEvent(EVENTS[event]),
    roomEnded: server.roomEnded,
    handoff: server.handoff,
  }
  return { server, port }
}
