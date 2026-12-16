/**
 * The browser's log records as OTLP/HTTP JSON, written by the browser's facade and read by the API's `POST /api/otel`.
 * The route is public, so what it forwards is rebuilt from what `readLogs` returns: the attributes of
 * `BROWSER_ATTRS` only, every string cut to its limit, and a resource of the server's own.
 */
import { ATTR, type AttrKey, type Severity } from './names.ts'

export type LogValue = string | number | boolean

export type BrowserRecord = {
  /** Milliseconds since the epoch. */
  readonly time: number
  readonly severity: Severity
  readonly body: string
  readonly attributes: Partial<Record<AttrKey, LogValue>>
  /** The trace the record belongs to, the log record's own `traceId`: 32 lowercase hex characters. */
  readonly traceId?: string | undefined
}

/** What a browser record may carry: no room name, no slug and no free-text key (invariant 11). */
export const BROWSER_ATTRS: readonly AttrKey[] = [
  ATTR.SESSION_ID,
  ATTR.COMPONENT,
  ATTR.ACTION,
  ATTR.SEVERITY,
  ATTR.EVENT_NAME,
  ATTR.EXCEPTION_TYPE,
  ATTR.EXCEPTION_STACKTRACE,
  ATTR.CONNECTION_FROM,
  ATTR.CONNECTION_TO,
  ATTR.CLOSE_CODE,
  ATTR.SEAT_INDEX,
]

export const LOG_LIMITS = {
  /** The largest request the route reads. */
  bytes: 32 * 1024,
  /** Records read from one request. */
  records: 20,
  /** Characters of a body or of an attribute that is no stack. */
  text: 200,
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

function attributeOf(key: AttrKey, value: unknown): LogValue | undefined {
  if (!isRaw(value)) return undefined
  const { stringValue, boolValue, intValue, doubleValue } = value
  if (typeof stringValue === 'string')
    return stringValue.slice(
      0,
      key === ATTR.EXCEPTION_STACKTRACE ? LOG_LIMITS.stack : LOG_LIMITS.text,
    )
  if (typeof boolValue === 'boolean') return boolValue
  const number = Number(intValue ?? doubleValue)
  return Number.isFinite(number) ? number : undefined
}

/** A W3C trace id; all zeros names no trace. The route is public, so this is the whole validation. */
const TRACE_ID = /^(?!0{32})[0-9a-f]{32}$/

function recordOf(raw: Raw, now: number): BrowserRecord | undefined {
  const body = isRaw(raw['body']) ? raw['body']['stringValue'] : undefined
  if (typeof body !== 'string') return undefined
  const attributes: Partial<Record<AttrKey, LogValue>> = {}
  for (const { key, value } of listOf(raw['attributes'])) {
    const known = BROWSER_ATTRS.find((name) => name === key)
    if (known === undefined) continue
    const read = attributeOf(known, value)
    if (read !== undefined) attributes[known] = read
  }
  const traceId = raw['traceId']
  const nanos = raw['timeUnixNano']
  const time =
    typeof nanos === 'string' && /^\d{7,20}$/.test(nanos) ? Number(nanos.slice(0, -6)) : now
  return {
    time,
    severity: severityOf(raw['severityNumber']),
    body: body.slice(0, LOG_LIMITS.text),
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
    .flatMap((resource) => listOf(resource['scopeLogs']))
    .flatMap((scope) => listOf(scope['logRecords']))
    .slice(0, LOG_LIMITS.records)
    .flatMap((raw) => recordOf(raw, now) ?? [])
  return records.length === 0 ? undefined : records
}
