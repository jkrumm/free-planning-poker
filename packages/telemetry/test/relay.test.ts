import { describe, expect, test } from 'bun:test'
import { createBrowserTelemetry, reportGlobal } from '../src/facade.reporter.ts'
import { ATTR, SERVICE } from '../src/names.ts'
import { LOG_LIMITS, logsPayload, readLogs } from '../src/otlp.ts'

const NOW = 1_700_000_000_000
const SENTENCE = 'the team of Zq7Name said something'

/** What the client writes, as sent and as the relay reads it. */
function written(write: (telemetry: ReturnType<typeof createBrowserTelemetry>) => void) {
  const sent: string[] = []
  const telemetry = createBrowserTelemetry({
    endpoint: '/api/otel',
    service: SERVICE.room,
    build: '2a4c146',
    route: () => '/room/:slug',
    fetch: async (_url, init) => void sent.push(init.body),
    now: () => NOW,
    schedule: () => {},
  })
  write(telemetry)
  telemetry.flush()
  const wire = JSON.parse(sent[0]!).resourceLogs[0].scopeLogs[0].logRecords[0]
  const attributes = Object.fromEntries(
    wire.attributes.map(({ key, value }: { key: string; value: Record<string, unknown> }) => [
      key,
      Object.values(value)[0],
    ]),
  )
  return { body: wire.body.stringValue as string, attributes, read: readLogs(sent[0]!, NOW)![0]! }
}

const STACKS = {
  chrome: [
    'TypeError: x',
    '    at new Table (https://h.test/_room/assets/index-a1.js:1:2)',
    '    at async load (https://h.test/room/zq7-slug:3:4)',
    '    at get value [as current] (https://h.test/_room/assets/index-a1.js:5:6)',
    '    at Object.<anonymous> (https://h.test/_room/assets/index-a1.js:7:8)',
    '    at async Store.#write (https://h.test/_room/assets/index-a1.js:9:10)',
    '    at https://h.test/_room/assets/index-a1.js:11:12',
  ],
  firefox: [
    'render/<@https://h.test/_room/assets/index-a1.js:1:2',
    'mount/</<@https://h.test/room/zq7-slug:3:4',
    'async*load@https://h.test/_room/assets/index-a1.js:5:6',
    '@https://h.test/_room/assets/index-a1.js:7:8',
  ],
  safari: [
    'global code@https://h.test/room/zq7-slug:1:2',
    'module code@https://h.test/_room/assets/index-a1.js:3:4',
    'render@https://h.test/_room/assets/index-a1.js:5:6',
  ],
}

const errorOf = (stack: readonly string[]) =>
  Object.assign(new TypeError('x'), { stack: stack.join('\n') })

/** One record of a request, as a sender could shape it. */
function relayed(attributes: Record<string, unknown>, time = NOW) {
  const body = logsPayload(
    [{ time, severity: 'high', body: SENTENCE, attributes: attributes as never }],
    {},
    'scope',
  )
  return readLogs(body, NOW)![0]!
}

describe('every record the client writes keeps its meaning', () => {
  test.each(Object.entries(STACKS))('errors with a %s stack', (_name, stack) => {
    const event = (type: string) =>
      Object.assign(new Event(type), { error: errorOf(stack), reason: errorOf(stack) })
    for (const type of ['error', 'unhandledrejection']) {
      const { body, attributes, read } = written((telemetry) =>
        reportGlobal(event(type), telemetry),
      )
      expect(read.body).toBe(body)
      expect(read.attributes).toEqual(attributes)
      expect(String(read.attributes[ATTR.EXCEPTION_STACKTRACE]).split('\n')).toHaveLength(
        stack.filter((line) => /:\d+$/.test(line.replace(/\)$/, ''))).length,
      )
    }
  })

  test('a stack of eval frames only keeps the place in the evaluated script', () => {
    const error = errorOf([
      'TypeError: x',
      '    at eval (eval at evaluate (:377:30), <anonymous>:3:13)',
      '    at eval (eval at run (eval at load (https://h.test/room/zq7-slug#zq7-code:1:2), <anonymous>:3:4), <anonymous>:5:6)',
      'eval@https://h.test/room/zq7-slug line 3 > eval:7:8',
    ])
    const firefox = errorOf(['@https://h.test/room/zq7-slug line 1 > eval line 2 > Function:9:10'])
    for (const [thrown, frames] of [
      [error, 'at eval (<anonymous>:3:13)\nat eval (<anonymous>:5:6)'],
      [firefox, 'at <anonymous>:9:10'],
    ] as const) {
      const { attributes, read } = written((telemetry) =>
        telemetry.recordError(thrown, { component: 'window', action: 'error' }, 'high'),
      )
      expect(read.attributes).toEqual(attributes)
      expect(read.attributes[ATTR.EXCEPTION_STACKTRACE]).toBe(frames)
    }
  })

  test('a route render error with no frame', () => {
    const { body, attributes, read } = written((telemetry) =>
      telemetry.recordError('boom', { component: 'route', action: 'render' }, 'high'),
    )
    expect(read.body).toBe(body)
    expect(read.attributes).toEqual(attributes)
  })

  test('a connection change', () => {
    const { body, attributes, read } = written((telemetry) =>
      telemetry.connection({ from: 'live', to: 'code-required', closeCode: 4001, seat: 0 }),
    )
    expect(read.body).toBe(body)
    expect(read.attributes).toEqual(attributes)
  })
})

describe('the relay takes a value only in its known shape', () => {
  test.each(
    [
      ATTR.SESSION_ID,
      ATTR.COMPONENT,
      ATTR.ACTION,
      ATTR.SEVERITY,
      ATTR.EVENT_NAME,
      ATTR.EXCEPTION_TYPE,
      ATTR.EXCEPTION_STACKTRACE,
      ATTR.ERROR_CAUSE,
      ATTR.CONNECTION_FROM,
      ATTR.CONNECTION_TO,
      ATTR.CLOSE_CODE,
      ATTR.SEAT_INDEX,
      ATTR.ROUTE,
      ATTR.BUILD,
    ].map((key) => [key]),
  )('a sentence as %s arrives nowhere', (key) => {
    const read = relayed({ [key]: SENTENCE })
    // A stack that is refused whole still says that an error had no cause the relay could take.
    expect(read.attributes).toEqual(
      key === ATTR.EXCEPTION_STACKTRACE ? { [ATTR.ERROR_CAUSE]: 'other' } : {},
    )
    expect(read.body).not.toContain('Zq7Name')
  })

  test('the body is built from the values', () => {
    expect(relayed({ [ATTR.COMPONENT]: 'window', [ATTR.ACTION]: 'error' }).body).toBe(
      'window error failed',
    )
  })

  test('a frame whose function name is a sentence keeps its place only, another path goes', () => {
    const stack = [
      `at ${SENTENCE} (/_room/assets/a.js:1:2)`,
      `at f (/${SENTENCE}:1:2)`,
      SENTENCE,
      'at f (/room/:slug:3:4)',
    ].join('\n')
    expect(relayed({ [ATTR.EXCEPTION_STACKTRACE]: stack }).attributes).toEqual({
      [ATTR.EXCEPTION_STACKTRACE]: 'at /_room/assets/a.js:1:2\nat f (/room/:slug:3:4)',
    })
  })

  test('a stack whose frames are all refused leaves the cause in its place', () => {
    const stack = `at f (/${SENTENCE}:1:2)\n${SENTENCE}`
    expect(relayed({ [ATTR.EXCEPTION_STACKTRACE]: stack }).attributes).toEqual({
      [ATTR.ERROR_CAUSE]: 'other',
    })
  })

  test('a kept stack stays under its limit', () => {
    const stack = 'at f (/_room/assets/a.js:1:2)\n'.repeat(400)
    const kept = String(
      relayed({ [ATTR.EXCEPTION_STACKTRACE]: stack }).attributes[ATTR.EXCEPTION_STACKTRACE],
    )
    expect(kept.length).toBeLessThanOrEqual(LOG_LIMITS.stack)
  })

  test('a time more than ten minutes away becomes now', () => {
    const minute = 60_000
    expect(relayed({}, NOW + 365 * 24 * 60 * minute).time).toBe(NOW)
    expect(relayed({}, NOW - 11 * minute).time).toBe(NOW)
    expect(relayed({}, NOW + 9 * minute).time).toBe(NOW + 9 * minute)
  })
})
