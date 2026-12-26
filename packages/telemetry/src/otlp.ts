/**
 * The browser's log records as OTLP/HTTP JSON, written by the browser's facade and read by the API's `POST /api/otel`.
 * The route is public, so what it forwards is rebuilt from what `readLogs` returns: the attributes of
 * `BROWSER_ATTRS` only, each in its known shape (shapes.ts), a body made of them, and a resource of the server's own.
 */
import { ATTR, EVENT, RESOURCE, SERVICE, type AttrKey, type Severity } from './names.ts'
import { SHAPES, type LogValue } from './shapes.ts'

export type { LogValue }

export type BrowserRecord = {
  /** Milliseconds since the epoch. */
  readonly time: number
  readonly severity: Severity
  readonly body: string
  readonly attributes: Partial<Record<AttrKey, LogValue>>
  /** The trace the record belongs to, the log record's own `traceId`: 32 lowercase hex characters. */
  readonly traceId?: string | undefined
  /** The app the sender named, read back by `readLogs`: the room or the site. */
  readonly service?: typeof SERVICE.room | typeof SERVICE.site | undefined
}

/** What a browser record may carry. */
export const BROWSER_ATTRS = Object.keys(SHAPES) as readonly AttrKey[]

export const LOG_LIMITS = {
  /** The largest request the route reads. */
  bytes: 32 * 1024,
  /** Records read from one request. */
  records: 20,
  stack: 4000,
} as const

const SEVERITY_NUMBER = {
  low: { number: 9, text: 'INFO' },
  medium: { number: 13, text: 'WARN' },
  high: { number: 17, text: 'ERROR' },
  critical: { number: 21, text: 'FATAL' },
} as const satisfies Record<Severity, { number: number; text: string }>

const severityOf = (number: unknown): Severity => {
  const given = typeof number === 'number' ? number : 0
  if (given >= SEVERITY_NUMBER.critical.number) return 'critical'
  if (given >= SEVERITY_NUMBER.high.number) return 'high'
  return given >= SEVERITY_NUMBER.medium.number ? 'medium' : 'low'
}

const valueOf = (value: LogValue) => {
  if (typeof value === 'string') return { stringValue: value }
  if (typeof value === 'boolean') return { boolValue: value }
  return Number.isInteger(value) ? { intValue: value } : { doubleValue: value }
}

const pairs = (record: Readonly<Record<string, LogValue>>) =>
  Object.entries(record).map(([key, value]) => ({ key, value: valueOf(value) }))

/** One request's body: every record under one resource and one scope, named as the resource's service. */
export function logsPayload(
  records: readonly BrowserRecord[],
  resource: Readonly<Record<string, string>>,
  scope: string,
): string {
  const logRecords = records.map((record) => ({
    timeUnixNano: `${Math.trunc(record.time)}000000`,
    severityNumber: SEVERITY_NUMBER[record.severity].number,
    severityText: SEVERITY_NUMBER[record.severity].text,
    body: { stringValue: record.body },
    attributes: pairs(record.attributes as Readonly<Record<string, LogValue>>),
    ...(record.traceId === undefined ? {} : { traceId: record.traceId }),
  }))
  return JSON.stringify({
    resourceLogs: [
      {
        resource: { attributes: pairs(resource) },
        scopeLogs: [{ scope: { name: scope }, logRecords }],
      },
    ],
  })
}

type Raw = Readonly<Record<string, unknown>>
const isRaw = (input: unknown): input is Raw =>
  typeof input === 'object' && input !== null && !Array.isArray(input)
const listOf = (input: unknown): Raw[] => (Array.isArray(input) ? input.filter(isRaw) : [])

function valueRead(value: unknown): LogValue | undefined {
  if (!isRaw(value)) return undefined
  const { stringValue, boolValue, intValue, doubleValue } = value
  if (typeof stringValue === 'string') return stringValue
  if (typeof boolValue === 'boolean') return boolValue
  const number = Number(intValue ?? doubleValue)
  return Number.isFinite(number) ? number : undefined
}

function attributeOf(key: AttrKey, value: unknown): LogValue | undefined {
  const read = valueRead(value)
  const shaped = read === undefined ? undefined : SHAPES[key]?.(read)
  return key === ATTR.EXCEPTION_STACKTRACE && typeof shaped === 'string'
    ? shaped.slice(0, LOG_LIMITS.stack)
    : shaped
}

/** How far a sender's clock may be from the server's before its time is not believed. */
const MAX_SKEW_MS = 10 * 60_000

/** The body the client writes, made again from the values that were taken. */
function bodyOf(attributes: BrowserRecord['attributes']): string {
  const word = (key: AttrKey) => String(attributes[key] ?? 'unknown')
  const connection = [ATTR.EVENT_NAME, ATTR.CONNECTION_FROM, ATTR.CONNECTION_TO].some(
    (key) => attributes[key] !== undefined,
  )
  return connection
    ? `${EVENT.CONNECTION_CHANGED} ${word(ATTR.CONNECTION_FROM)} ${word(ATTR.CONNECTION_TO)}`
    : `${word(ATTR.COMPONENT)} ${word(ATTR.ACTION)} failed`
}

/** A W3C trace id; all zeros names no trace. The route is public, so this is the whole validation. */
const TRACE_ID = /^(?!0{32})[0-9a-f]{32}$/

/** The service a resource of the request names: the site, or else the room. */
function serviceOf(resource: Raw): BrowserRecord['service'] {
  const named = isRaw(resource['resource']) ? listOf(resource['resource']['attributes']) : []
  const site = named.some(
    ({ key, value }) =>
      key === RESOURCE.SERVICE_NAME && isRaw(value) && value['stringValue'] === SERVICE.site,
  )
  return site ? SERVICE.site : SERVICE.room
}

function recordOf(raw: Raw, now: number): BrowserRecord | undefined {
  // A log record has a body; what it says is not taken.
  if (!isRaw(raw['body']) || typeof raw['body']['stringValue'] !== 'string') return undefined
  const attributes: Partial<Record<AttrKey, LogValue>> = {}
  let hadStack = false
  for (const { key, value } of listOf(raw['attributes'])) {
    const known = BROWSER_ATTRS.find((name) => name === key)
    if (known === undefined) continue
    hadStack ||= known === ATTR.EXCEPTION_STACKTRACE
    const read = attributeOf(known, value)
    if (read !== undefined) attributes[known] = read
  }
  // An error arrives with its frames or a cause, so a stack of which no frame was taken still leaves one.
  if (hadStack && attributes[ATTR.EXCEPTION_STACKTRACE] === undefined)
    attributes[ATTR.ERROR_CAUSE] ??= 'other'
  const traceId = raw['traceId']
  const nanos = raw['timeUnixNano']
  const sent =
    typeof nanos === 'string' && /^\d{7,20}$/.test(nanos) ? Number(nanos.slice(0, -6)) : now
  const time = Math.abs(sent - now) > MAX_SKEW_MS ? now : sent
  return {
    time,
    severity: severityOf(raw['severityNumber']),
    body: bodyOf(attributes),
    attributes,
    ...(typeof traceId === 'string' && TRACE_ID.test(traceId) ? { traceId } : {}),
  }
}

/** The records of a request's body, or undefined where it is no OTLP logs JSON with a record in it. */
export function readLogs(text: string, now: number): BrowserRecord[] | undefined {
  let input: unknown
  try {
    input = JSON.parse(text)
  } catch {
    return undefined
  }
  if (!isRaw(input)) return undefined
  const records = listOf(input['resourceLogs'])
    .flatMap((resource) => {
      const service = serviceOf(resource)
      return listOf(resource['scopeLogs'])
        .flatMap((scope) => listOf(scope['logRecords']))
        .map((raw) => ({ raw, service }))
    })
    .slice(0, LOG_LIMITS.records)
    .flatMap(({ raw, service }) => {
      const record = recordOf(raw, now)
      return record === undefined ? [] : [{ ...record, service }]
    })
  return records.length === 0 ? undefined : records
}
