/**
 * The shape of every value the browser's client writes into a record. `POST /api/otel` is public, so it takes a value
 * only in this shape: a closed set, a short identifier, a UUID, a whole number, or stack frames.
 */
import { ATTR, ERROR_CAUSES, EVENT, SEVERITIES, type AttrKey } from './names.ts'
import { isBuild, isRoute } from './page.ts'

export type LogValue = string | number | boolean

/** A component or an action: `window`, `unhandledrejection`. */
const NAME = /^[A-Za-z][A-Za-z0-9_-]{0,31}$/
/** A connection state of the room client: `live`, `code-required`. */
const STATE = /^[a-z][a-z-]{0,23}$/
/** An error's class name, or `typeof` of what was thrown instead. */
export const TYPE_NAME = /^[A-Za-z0-9_$.]{1,64}$/
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

// A frame as `framesOf` writes it: `at name (path:line:column)`, or `at path:line:column` without a name.
const FRAME = /^at (?:(.*) \((\S+)\)|(\S+))$/
const PLACE = /^(?:(?:\/[A-Za-z0-9._~@+:-]*){1,20}|<anonymous>):\d{1,9}:\d{1,9}$/
const PLACE_LENGTH = 200

const PART = '(?:#?[A-Za-z_$][A-Za-z0-9_$]*|<anonymous>|<computed>)'
/**
 * V8's `new X`, `async X`, `get X`, `X [as y]` and `Object.<anonymous>`, Firefox's `X/<` and `async*X`, and Safari's
 * names for code outside a function.
 */
const FUNCTION = new RegExp(
  `^(?:(?:async(?: |\\*))?(?:(?:new|get|set) )?${PART}(?:\\.${PART}|/${PART}|/?<)*(?: \\[as ${PART}\\])?|(?:global|module|eval) code)$`,
)
const FUNCTION_LENGTH = 100

function frameOf(line: string): string | undefined {
  const match = FRAME.exec(line)
  if (match === null) return undefined
  const [, name, named, bare] = match
  const place = named ?? bare!
  if (place.length > PLACE_LENGTH || !PLACE.test(place)) return undefined
  return name !== undefined && name.length <= FUNCTION_LENGTH && FUNCTION.test(name)
    ? `at ${name} (${place})`
    : `at ${place}`
}

type Shape = (value: LogValue) => LogValue | undefined

const only =
  (test: (value: string) => boolean): Shape =>
  (value) =>
    typeof value === 'string' && test(value) ? value : undefined
const matching = (pattern: RegExp): Shape => only((value) => pattern.test(value))
const among = (set: readonly string[]): Shape => only((value) => set.includes(value))
const count: Shape = (value) =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 9999
    ? value
    : undefined

/** What a browser record may carry, each with its shape: no room name, no slug and no free-text key (invariant 11). */
export const SHAPES: Partial<Record<AttrKey, Shape>> = {
  [ATTR.SESSION_ID]: matching(UUID),
  [ATTR.COMPONENT]: matching(NAME),
  [ATTR.ACTION]: matching(NAME),
  [ATTR.SEVERITY]: among(SEVERITIES),
  [ATTR.EVENT_NAME]: among([EVENT.CONNECTION_CHANGED]),
  [ATTR.EXCEPTION_TYPE]: matching(TYPE_NAME),
  [ATTR.EXCEPTION_STACKTRACE]: (value) => {
    if (typeof value !== 'string') return undefined
    const frames = value.split('\n').flatMap((line) => frameOf(line) ?? [])
    return frames.length === 0 ? undefined : frames.join('\n')
  },
  [ATTR.ERROR_CAUSE]: among(ERROR_CAUSES),
  [ATTR.CONNECTION_FROM]: matching(STATE),
  [ATTR.CONNECTION_TO]: matching(STATE),
  [ATTR.CLOSE_CODE]: count,
  [ATTR.SEAT_INDEX]: count,
  [ATTR.ROUTE]: only(isRoute),
  [ATTR.BUILD]: only(isBuild),
}
