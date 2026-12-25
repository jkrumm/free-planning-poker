import { describe, expect, test } from 'bun:test'
import { createBrowserTelemetry, type BrowserRequest } from '../src/facade.reporter.ts'
import { ATTR, SERVICE } from '../src/names.ts'
import { BROWSER_ATTRS, LOG_LIMITS, logsPayload, readLogs } from '../src/otlp.ts'
import { framesOf, typeOf } from '../src/scrub.ts'

function start() {
  const sent: BrowserRequest[] = []
  const due: (() => void)[] = []
  const telemetry = createBrowserTelemetry({
    endpoint: 'https://room.test/api/otel',
    service: SERVICE.room,
    build: '2a4c146f00ba4',
    route: () => '/room/:slug',
    fetch: async (_url, init) => void sent.push(init),
    now: () => 1_700_000_000_000,
    schedule: (run) => void due.push(run),
  })
  const tick = () => {
    for (const run of due.splice(0)) run()
  }
  const records = () => sent.flatMap((request) => readLogs(request.body, 0) ?? [])
  return { telemetry, sent, due, tick, records }
}

const at = { component: 'window', action: 'error' }

const thrown = (stack: string, message = 'boom Zq7Name'): Error =>
  Object.assign(new TypeError(message), { stack })

describe('the frames of a browser error', () => {
  test('a Chrome stack loses its message, origin, query and fragment, and the slug', () => {
    const message = 'vote of Zq7Name\n    at Zq7Name:1:1'
    const stack = [
      `TypeError: ${message}`,
      '    at render (https://h.test/room/zq7-slug?name=Zq7Name#zq7code:3:7)',
      '    at https://h.test/_room/assets/index-a1.js?v=2:10:20',
      '    at async load (https://h.test/api/rooms/zq7-slug/topics:1:2)',
      '    at JSON.parse (<anonymous>)',
    ].join('\n')
    expect(framesOf(thrown(stack, message))).toBe(
      [
        'at render (/room/:slug:3:7)',
        'at /_room/assets/index-a1.js:10:20',
        'at async load (/api/rooms/:slug/topics:1:2)',
      ].join('\n'),
    )
  })

  test('a Firefox or Safari stack is rewritten the same way', () => {
    const stack = [
      'vote@https://h.test/room/zq7-slug/history#zq7code:3:7',
      '@https://h.test/_room/assets/index-a1.js:10:20',
      'global code@https://h.test/room/zq7-slug:1:1',
    ].join('\n')
    expect(framesOf(thrown(stack))).toBe(
      [
        'at vote (/room/:slug/history:3:7)',
        'at /_room/assets/index-a1.js:10:20',
        'at global code (/room/:slug:1:1)',
      ].join('\n'),
    )
  })

  test('a message that stands inside a Firefox stack cuts no frame', () => {
    const stack = [
      'render@https://h.test/_room/assets/index-a1.js:10:20',
      'load@https://h.test/_room/assets/index-a1.js:30:40',
    ].join('\n')
    const both = [
      'at render (/_room/assets/index-a1.js:10:20)',
      'at load (/_room/assets/index-a1.js:30:40)',
    ].join('\n')
    expect(framesOf(thrown(stack, 'render'))).toBe(both)
    expect(framesOf(thrown(stack, 'load'))).toBe(both)
    expect(framesOf(thrown(stack, 'a1.js'))).toBe(both)
  })

  test('a V8 header is cut whatever name it carries, and so is a message with none', () => {
    const message = 'vote\n    at Zq7Name:1:1'
    const frame = '\n    at https://h.test/_room/assets/index-a1.js:10:20'
    for (const header of [`Error: ${message}`, `RenamedAfterSuper: ${message}`, message])
      expect(framesOf(thrown(header + frame, message))).toBe('at /_room/assets/index-a1.js:10:20')
  })

  test('a thrown value is named by its type, an odd name by Error', () => {
    expect(typeOf('Zq7Name')).toBe('string')
    expect(typeOf(Object.assign(new Error('x'), { name: 'a room name' }))).toBe('Error')
    expect(typeOf(new RangeError('x'))).toBe('RangeError')
  })
})

describe('the browser facade', () => {
  test('a browser that software drives records and sends nothing: a test or a probe is no visitor', () => {
    const sent: BrowserRequest[] = []
    const due: (() => void)[] = []
    const telemetry = createBrowserTelemetry({
      endpoint: 'https://room.test/api/otel',
      automated: true,
      service: SERVICE.room,
      build: undefined,
      route: () => '/room/:slug',
      fetch: async (_url, init) => void sent.push(init),
      now: () => 0,
      schedule: (run) => void due.push(run),
    })
    telemetry.recordError(new Error('x'), at, 'high')
    telemetry.connection({ from: 'connecting', to: 'live', closeCode: null })
    telemetry.flush()
    expect(due).toHaveLength(0)
    expect(sent).toHaveLength(0)
  })

  test('records wait, go in one request with keepalive, and share a session id', () => {
    const { telemetry, sent, due, tick, records } = start()
    telemetry.recordError(new Error('x'), at, 'high')
    telemetry.connection({
      from: 'live',
      to: 'reconnecting',
      closeCode: 1006,
      seat: 2,
    })
    expect(sent).toHaveLength(0)
    expect(due).toHaveLength(1)
    tick()
    expect(sent).toHaveLength(1)
    expect(sent[0]?.keepalive).toBe(true)
    const [error, change] = records()
    expect(error?.severity).toBe('high')
    expect(error?.attributes).toMatchObject({ [ATTR.COMPONENT]: 'window', [ATTR.ACTION]: 'error' })
    expect(change?.severity).toBe('low')
    expect(change?.attributes).toMatchObject({
      [ATTR.CONNECTION_FROM]: 'live',
      [ATTR.CONNECTION_TO]: 'reconnecting',
      [ATTR.CLOSE_CODE]: 1006,
      [ATTR.SEAT_INDEX]: 2,
    })
    expect(change?.attributes[ATTR.SESSION_ID]).toBe(error!.attributes[ATTR.SESSION_ID]!)
    expect(sent[0]?.body).toContain(SERVICE.room)
  })

  test('a connection change carries the trace id it was given, and none without one', () => {
    const { telemetry, tick, records } = start()
    const traceId = '0af7651916cd43dd8448eb211c80319c'
    telemetry.connection({ from: 'live', to: 'reconnecting', closeCode: 1006, traceId })
    telemetry.connection({ from: 'reconnecting', to: 'live', closeCode: 1006 })
    tick()
    const [first, second] = records()
    expect(first?.traceId).toBe(traceId)
    expect(second && 'traceId' in second).toBe(false)
  })

  test('an error with no frame left says which kind of failure it was, from a closed set', () => {
    const { telemetry, tick, records } = start()
    const messages = [
      'Failed to fetch dynamically imported module: https://h.test/_room/assets/a.js',
      'error loading dynamically imported module: https://h.test/_room/assets/a.js',
      'Importing a module script failed.',
      'Unable to preload CSS for /_room/assets/a.css',
      'Failed to fetch',
      'NetworkError when attempting to fetch resource.',
      'Load failed',
      'vote of Zq7Name',
    ]
    for (const message of messages) telemetry.recordError(thrown('', message), at, 'high')
    telemetry.recordError('Zq7Name', at, 'high')
    telemetry.flush()
    tick()
    const causes = records().map((record) => record.attributes[ATTR.ERROR_CAUSE])
    expect(causes).toEqual([
      ...Array<string>(4).fill('chunk'),
      ...Array<string>(3).fill('network'),
      'other',
      'other',
    ])
  })

  test('an error with frames carries no cause, and the API keeps none outside the set', () => {
    const { telemetry, tick, records } = start()
    telemetry.recordError(
      thrown('TypeError: Load failed\n    at https://h.test/a.js:1:1', 'Load failed'),
      at,
      'high',
    )
    tick()
    expect(records()[0]?.attributes[ATTR.ERROR_CAUSE]).toBeUndefined()
    const forged = logsPayload(
      [{ time: 0, severity: 'low', body: 'x', attributes: { [ATTR.ERROR_CAUSE]: 'Zq7Name' } }],
      { 'service.name': SERVICE.room },
      SERVICE.room,
    )
    expect(readLogs(forged, 0)?.[0]?.attributes[ATTR.ERROR_CAUSE]).toBeUndefined()
  })

  test('one error object is recorded once, a loop is capped, and a request stays under the limit', () => {
    const { telemetry, sent, tick, records } = start()
    const same = new Error('x')
    telemetry.recordError(same, at, 'high')
    telemetry.recordError(same, at, 'high')
    const long = `Error\n${'    at f (https://h.test/_room/assets/a.js:1:1)\n'.repeat(200)}`
    for (let index = 0; index < 100; index++) telemetry.recordError(thrown(long, ''), at, 'high')
    tick()
    expect(records()).toHaveLength(50)
    for (const request of sent)
      expect(new TextEncoder().encode(request.body).length).toBeLessThan(LOG_LIMITS.bytes)
  })

  test('with no endpoint nothing is scheduled and nothing is sent', () => {
    const sent: BrowserRequest[] = []
    const due: (() => void)[] = []
    const off = createBrowserTelemetry({
      endpoint: undefined,
      service: SERVICE.room,
      build: undefined,
      route: () => 'other',
      fetch: async (_url, init) => void sent.push(init),
      now: () => 0,
      schedule: (run) => void due.push(run),
    })
    off.recordError(new Error('x'), at, 'high')
    off.connection({ from: 'live', to: 'reconnecting', closeCode: null })
    off.flush()
    expect(due).toHaveLength(0)
    expect(sent).toHaveLength(0)
  })

  test('a send that fails or throws is swallowed', () => {
    for (const fetch of [
      async () => Promise.reject(new Error('offline')),
      () => {
        throw new Error('refused')
      },
    ]) {
      const telemetry = createBrowserTelemetry({
        endpoint: '/api/otel',
        service: SERVICE.room,
        build: undefined,
        route: () => 'other',
        fetch,
        now: () => 0,
        schedule: () => {},
      })
      telemetry.recordError(new Error('x'), at, 'high')
      expect(() => telemetry.flush()).not.toThrow()
    }
  })
})

describe('what the route reads of a request', () => {
  test('only the browser attributes, whatever resource was sent', () => {
    const body = logsPayload(
      [
        {
          time: 12_000,
          severity: 'critical',
          body: 'x'.repeat(500),
          attributes: {
            [ATTR.ROOM_ID]: 'zq7-slug',
            [ATTR.COMPONENT]: 'y'.repeat(500),
            [ATTR.ACTION]: 'error',
            [ATTR.CLOSE_CODE]: 4001,
          },
        },
      ],
      { 'service.name': 'someone-else' },
      'other',
    )
    expect(BROWSER_ATTRS).not.toContain(ATTR.ROOM_ID)
    expect(readLogs(body, 0)).toEqual([
      {
        time: 12_000,
        severity: 'critical',
        body: 'unknown error failed',
        attributes: { [ATTR.ACTION]: 'error', [ATTR.CLOSE_CODE]: 4001 },
        service: SERVICE.room,
      },
    ])
  })

  test('a record keeps its trace id through the wire, as the log record’s own field', () => {
    const traceId = '0af7651916cd43dd8448eb211c80319c'
    const record = {
      time: 1,
      severity: 'low',
      body: 'unknown unknown failed',
      attributes: {},
      traceId,
    } as const
    const body = logsPayload([record], {}, 'scope')
    expect(JSON.parse(body).resourceLogs[0].scopeLogs[0].logRecords[0].traceId).toBe(traceId)
    expect(readLogs(body, 0)).toEqual([{ ...record, service: SERVICE.room }])
  })

  test('a trace id that is not 32 lowercase hex characters is dropped and the record kept', () => {
    const bad = [
      'zz',
      '0'.repeat(32),
      'A'.repeat(32),
      'a'.repeat(31),
      'a'.repeat(33),
      `${'a'.repeat(32)}\n`,
      7,
      null,
    ]
    for (const traceId of bad) {
      const body = JSON.stringify({
        resourceLogs: [{ scopeLogs: [{ logRecords: [{ body: { stringValue: 'b' }, traceId }] }] }],
      })
      const [read] = readLogs(body, 0) ?? []
      expect(read?.body).toBe('unknown unknown failed')
      expect(read && 'traceId' in read).toBe(false)
    }
  })

  test('a body that is no OTLP logs JSON with a record is refused', () => {
    for (const body of ['', 'nope', '[]', '{}', '{"resourceLogs":[{"scopeLogs":[{}]}]}'])
      expect(readLogs(body, 0)).toBeUndefined()
  })
})

test('every record carries the tab’s build, cut short, and the route pattern, and names the site as itself', () => {
  const sent: string[] = []
  const telemetry = createBrowserTelemetry({
    endpoint: '/api/otel',
    service: SERVICE.site,
    build: '2a4c146f00ba4d',
    route: () => '/:lang/guide',
    fetch: async (_url, init) => void sent.push(init.body),
    now: () => 0,
    schedule: () => {},
  })
  telemetry.recordError(new Error('x'), at, 'high')
  telemetry.flush()
  expect(readLogs(sent[0]!, 0)?.[0]).toMatchObject({
    service: SERVICE.site,
    attributes: { [ATTR.BUILD]: '2a4c146', [ATTR.ROUTE]: '/:lang/guide' },
  })
})
