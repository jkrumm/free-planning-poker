/**
 * Every name telemetry carries, in one place (rule `telemetry.md`): the services, the resource attributes, the
 * attributes, the log events, the metrics and the spans. A name written as a string anywhere else is refused by
 * `packages/telemetry/test/names.test.ts`. Pure data: the OpenTelemetry libraries are imported by the facades.
 */

/** The estate's service names, registered in the vps repo's `observability/services.yaml` by the row that first emits one. */
export const SERVICE = {
  api: 'fpp-api',
  room: 'fpp-room',
  site: 'fpp-site',
} as const
export type ServiceName = (typeof SERVICE)[keyof typeof SERVICE]

/** The resource attributes of the estate's telemetry contract (vps docs/observability.md, Telemetry contract). */
export const RESOURCE = {
  SERVICE_NAME: 'service.name',
  SERVICE_NAMESPACE: 'service.namespace',
  SERVICE_VERSION: 'service.version',
  ENVIRONMENT: 'deployment.environment.name',
} as const

/** Groups the three services as one app in ClickStack. */
export const NAMESPACE = 'free-planning-poker'

export type Environment = 'prod' | 'dev'

/**
 * The attribute keys of spans, log records and metric labels. A value is a number, a boolean or an enum from a closed
 * set: never a vote value, a display name, a room name or slug, a topic title, a tracker key or an access code
 * (invariant 11). A room is its numeric id, a seat its index.
 */
export const ATTR = {
  COMMAND_TYPE: 'fpp.command.type',
  COMMAND_OUTCOME: 'fpp.command.outcome',
  NACK_REASON: 'fpp.nack.reason',
  ROOM_ID: 'fpp.room.id',
  SEAT_INDEX: 'fpp.seat.index',
  CLOSE_CODE: 'fpp.ws.close_code',
  COMPONENT: 'fpp.component',
  ACTION: 'fpp.action',
  SEVERITY: 'fpp.severity',
  EVENT_NAME: 'event.name',
  /** A browser record's page: the route pattern, the tab's build, and the browser the API read (page.ts). */
  ROUTE: 'fpp.route',
  BUILD: 'fpp.build',
  BROWSER_FAMILY: 'fpp.browser.family',
  BROWSER_MAJOR: 'fpp.browser.major',
  /** What the day just closed brought, as counts: `fpp.day.closed` and `fpp.day.low`. */
  DAY_ROOMS: 'fpp.day.rooms',
  DAY_ROUNDS: 'fpp.day.rounds',
  DAY_ESTIMATORS: 'fpp.day.estimators',
  /** A browser's session: random, held in memory for one page load, never stored. */
  SESSION_ID: 'session.id',
  /** The connection state a browser left and the one it entered. */
  CONNECTION_FROM: 'fpp.connection.from',
  CONNECTION_TO: 'fpp.connection.to',
  EXCEPTION_TYPE: 'exception.type',
  EXCEPTION_STACKTRACE: 'exception.stacktrace',
  /** Why a browser error with no frame left failed, one of `ERROR_CAUSES`. */
  ERROR_CAUSE: 'fpp.error.cause',
  /** A request's method, route pattern (never the path) and answer: OpenTelemetry's HTTP server attributes. */
  HTTP_METHOD: 'http.request.method',
  HTTP_ROUTE: 'http.route',
  HTTP_STATUS: 'http.response.status_code',
} as const
export type AttrKey = (typeof ATTR)[keyof typeof ATTR]

/** A part of the app that did not load, a request that got no answer, or anything else. */
export const ERROR_CAUSES = ['chunk', 'network', 'other'] as const
export type ErrorCause = (typeof ERROR_CAUSES)[number]

/**
 * Where an error was caught and how bad it is, the first line that fits:
 * - it prevents the app from working: critical
 * - it blocks a user action (a system error, an auth failure): high
 * - it is a bug in validation logic, or recoverable and handled (a network issue, a failed query): medium
 * - it is informational: low
 * A user's bad input or a business conflict is no error at all (.claude/rules/telemetry.md, Never captured as an error).
 */
export const SEVERITIES = ['low', 'medium', 'high', 'critical'] as const
export type Severity = (typeof SEVERITIES)[number]

/** Log-based domain events: records with `event.name`, emitted by the adapter from the runtime's output. */
export const EVENT = {
  /** `/api/health` turned degraded: the API lost Postgres. One per outage and process. */
  HEALTH_DEGRADED: 'fpp.health.degraded',
  /** Postgres answers again after `fpp.health.degraded`. */
  HEALTH_RESTORED: 'fpp.health.restored',
  /** A UTC day is over and rolled up, with what it brought. */
  DAY_CLOSED: 'fpp.day.closed',
  /** Two working days in a row stayed far below normal. */
  DAY_LOW: 'fpp.day.low',
  ROOM_LOADED: 'fpp.room.loaded',
  ROOM_RELEASED: 'fpp.room.released',
  ROOM_LOST: 'fpp.room.lost',
  ROUND_REVEALED: 'fpp.round.revealed',
  /** A seat taken at a table by its first hello. No name, no index: a seat is counted, never named. */
  SEAT_JOINED: 'fpp.seat.joined',
  /** A seat that left, by its own command or when its hold ended. */
  SEAT_LEFT: 'fpp.seat.left',
  SEAT_KICKED: 'fpp.seat.kicked',
  /** A seat that came back after it showed reconnecting. Inside the grace it records nothing. */
  SEAT_RECONNECTED: 'fpp.seat.reconnected',
  /** The browser's room connection changed state. */
  CONNECTION_CHANGED: 'fpp.connection.changed',
} as const
export type EventName = (typeof EVENT)[keyof typeof EVENT]

/** The background jobs of the API, as basalt-server's job runner names them. */
export const JOB = {
  EXPIRY: 'expiry',
  ROLLUP: 'rollup',
  TABLES_OPEN: 'tables-open',
} as const

/** The traffic job's name, apart from `JOB`: the room's bundle carries that object whole and has no byte to spare. */
export const UMAMI_JOB = 'umami'

export const SPAN = {
  /** One per room socket upgrade, a server span: the address lookup is its child. */
  UPGRADE: 'GET /api/ws/:slug',
  /** One per command, continued from the frame's `traceparent` when it has one. */
  COMMAND: 'fpp.command',
  /** The work of a socket's first frame: the room's claim and load, the join or the reconnect. */
  HELLO: 'fpp.hello',
  /** A room leaving this process, its last snapshot written. */
  ROOM_RELEASE: 'fpp.room.release',
  /** A lost seat's hold ending. */
  SEAT_HOLD: 'fpp.seat.hold',
  /** One per run of a background job, a trace of its own, made by basalt-server's job runner. */
  JOB_EXPIRY: `job.${JOB.EXPIRY}`,
  JOB_ROLLUP: `job.${JOB.ROLLUP}`,
  JOB_TABLES_OPEN: `job.${JOB.TABLES_OPEN}`,
  /** The snapshot and history writes still waiting when the API shuts down. */
  SHUTDOWN_FLUSH: 'fpp.shutdown.flush',
} as const

type MetricDef = { readonly name: string; readonly unit: string; readonly description: string }

/** The server metrics of docs/v9/ARCHITECTURE.md, Measurement. Labels: the enums listed per metric. */
export const METRIC = {
  CONNECTIONS_ACTIVE: {
    name: 'fpp.ws.connections.active',
    unit: '{connection}',
    description: 'Open room sockets',
  },
  ROOMS_ACTIVE: {
    name: 'fpp.room.active',
    unit: '{room}',
    description: 'Rooms loaded in this process',
  },
  ROOM_SEATS: {
    name: 'fpp.room.seats',
    unit: '{seat}',
    description: 'Seats at the table when a room leaves this process',
  },
  COMMAND_DURATION: {
    name: 'fpp.command.duration',
    unit: 'ms',
    description: 'A command from its frame to its answer and fan-out',
  },
  FANOUT_DURATION: {
    name: 'fpp.fanout.duration',
    unit: 'ms',
    description: 'Publishing one event to the room',
  },
  WS_CLOSED: {
    name: 'fpp.ws.closed',
    unit: '{socket}',
    description: 'Sockets the runtime closed, by close code',
  },
  WS_RESUMED: {
    name: 'fpp.ws.resumed',
    unit: '{socket}',
    description: 'Sockets that came back with their seat token',
  },
  HANDOFF_DURATION: {
    name: 'fpp.deploy.handoff.duration',
    unit: 'ms',
    description: 'Draining this process: sockets closed and rooms written',
  },
  COMMAND_REJECTED: {
    name: 'fpp.command.rejected',
    unit: '{command}',
    description: 'Commands refused, by reason',
  },
} as const satisfies Record<string, MetricDef>

/** What each metric may carry besides nothing: a view drops every other attribute before export. */
export const METRIC_LABELS = {
  [METRIC.CONNECTIONS_ACTIVE.name]: [],
  [METRIC.ROOMS_ACTIVE.name]: [],
  [METRIC.ROOM_SEATS.name]: [],
  [METRIC.COMMAND_DURATION.name]: [ATTR.COMMAND_TYPE, ATTR.COMMAND_OUTCOME],
  [METRIC.FANOUT_DURATION.name]: [],
  [METRIC.WS_CLOSED.name]: [ATTR.CLOSE_CODE],
  [METRIC.WS_RESUMED.name]: [],
  [METRIC.HANDOFF_DURATION.name]: [],
  [METRIC.COMMAND_REJECTED.name]: [ATTR.NACK_REASON],
} as const satisfies Record<string, readonly AttrKey[]>
