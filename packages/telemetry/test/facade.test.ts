import { afterEach, describe, expect, test } from 'bun:test'
import { SpanStatusCode } from 'basalt-server/telemetry'
import { recordingTelemetry } from 'basalt-server/test'
import { createServerTelemetry, type ServerTelemetryConfig } from '../src/facade.server.ts'
import { ATTR, EVENT, SERVICE, SPAN } from '../src/names.ts'

const base: ServerTelemetryConfig = {
  service: SERVICE.api,
  exporting: false,
}
const info = { type: 'poker.vote', room: '1', seat: 0, traceparent: undefined }

let recording: ReturnType<typeof recordingTelemetry> | undefined
afterEach(() => recording?.stop())

/** The facade as it runs with an endpoint, recorded by basalt-server's test providers. */
const start = () => {
  recording = recordingTelemetry()
  const lines: string[] = []
  const telemetry = createServerTelemetry({
    ...base,
    exporting: true,
    lines: (line) => lines.push(line),
  })
  return { recorded: recording, lines, telemetry }
}

describe('with no endpoint', () => {
  test('nothing is recorded: commands run as they are, and nothing is exported or written', () => {
    const lines: string[] = []
    const telemetry = createServerTelemetry({ ...base, lines: (line) => lines.push(line) })
    let ran = 0
    telemetry.command(info, () => {
      ran += 1
      return { ok: true }
    })
    telemetry.fanout(() => {
      ran += 1
    })
    telemetry.recordEvent(EVENT.ROOM_LOADED)
    telemetry.roomEnded(3)
    expect(telemetry.exporting).toBe(false)
    expect(ran).toBe(2)
    expect(lines).toEqual([])
  })

  test('a bug is still one structured line: the operator sees it without a collector', () => {
    const lines: string[] = []
    const telemetry = createServerTelemetry({ ...base, lines: (line) => lines.push(line) })
    telemetry.recordError(new Error('boom'), { component: 'room-runtime', action: 'cmd' }, 'high')
    expect(lines.length).toBe(1)
    expect(JSON.parse(lines[0]!)).toMatchObject({
      level: 'error',
      service: SERVICE.api,
      [ATTR.COMPONENT]: 'room-runtime',
      [ATTR.ACTION]: 'cmd',
      [ATTR.EXCEPTION_TYPE]: 'Error',
    })
  })
})

describe('a scope', () => {
  test('a plain and an async piece of work each leave one span of its name, ended with the room', async () => {
    const { recorded, telemetry } = start()
    expect(telemetry.scope('release', '7', () => 1)).toBe(1)
    expect(telemetry.scope('hold', '7', () => 'held')).toBe('held')
    const gate = Promise.withResolvers<number>()
    const hello = telemetry.scope('hello', '7', () => gate.promise)
    expect(recorded.spans.map((span) => span.name)).toEqual([SPAN.ROOM_RELEASE, SPAN.SEAT_HOLD])
    gate.resolve(2)
    expect(await hello).toBe(2)
    expect(recorded.spans.map((span) => span.name)).toEqual([
      SPAN.ROOM_RELEASE,
      SPAN.SEAT_HOLD,
      SPAN.HELLO,
    ])
    for (const span of recorded.spans) {
      expect(span.attributes).toEqual({ [ATTR.ROOM_ID]: '7' })
      expect(span.status.code).toBe(SpanStatusCode.UNSET)
    }
  })

  test('a record written after an await inside it carries its trace ids', async () => {
    const { recorded, telemetry } = start()
    await telemetry.scope('hello', '7', async () => {
      await Promise.resolve()
      telemetry.recordEvent(EVENT.ROOM_LOADED)
    })
    expect(recorded.logs[0]?.traceId).toBe(recorded.spans[0]?.traceId)
    expect(recorded.logs[0]?.spanId).toBe(recorded.spans[0]?.spanId)
  })

  test('work that throws or rejects marks its span an error, without the message', async () => {
    const { recorded, telemetry } = start()
    expect(() =>
      telemetry.scope('release', '7', () => {
        throw new Error('zq7-secret')
      }),
    ).toThrow('zq7-secret')
    await expect(
      telemetry.scope('hello', '7', () => Promise.reject(new Error('zq7-secret'))),
    ).rejects.toThrow('zq7-secret')
    expect(recorded.spans.map((span) => span.status.code)).toEqual([
      SpanStatusCode.ERROR,
      SpanStatusCode.ERROR,
    ])
    expect(JSON.stringify(recorded.spans)).not.toContain('zq7-secret')
  })

  test('with no endpoint the work runs as it is', () => {
    const telemetry = createServerTelemetry(base)
    expect(telemetry.scope('hold', '7', () => 3)).toBe(3)
  })
})

describe('an exported command and error', () => {
  test('an error is exported by its type and its frames, never its message', () => {
    const { recorded, lines, telemetry } = start()
    telemetry.recordError(
      new Error('duplicate key (slug)=(zq7-secret-slug)'),
      { component: 'room-runtime', action: 'store' },
      'high',
    )
    const exported = JSON.stringify([recorded.spans, recorded.logs, lines])
    expect(exported).not.toContain('zq7-secret-slug')
    expect(exported).not.toContain('duplicate key')
    const record = recorded.logs[0]!
    expect(record.attributes).toMatchObject({ [ATTR.EXCEPTION_TYPE]: 'Error' })
    expect(String(record.attributes[ATTR.EXCEPTION_STACKTRACE])).toContain('facade.test.ts')
  })

  test('a bug inside a command marks its span, a refusal does not', () => {
    const { recorded, telemetry } = start()
    telemetry.command(info, () => ({ ok: false, reason: 'round_unknown' }))
    telemetry.command(info, () => ({ ok: false, reason: 'internal' }))
    expect(() =>
      telemetry.command(info, () => {
        throw new Error('bug')
      }),
    ).toThrow('bug')
    const status = recorded.spans.map((span) => span.status.code)
    expect(status).toEqual([SpanStatusCode.UNSET, SpanStatusCode.ERROR, SpanStatusCode.ERROR])
    expect(recorded.spans.map((span) => span.attributes[ATTR.COMMAND_OUTCOME])).toEqual([
      'nack',
      'internal',
      'internal',
    ])
  })

  test('a record written inside a command carries its trace ids', () => {
    const { recorded, lines, telemetry } = start()
    telemetry.command(info, () => {
      telemetry.recordError(new Error('x'), { component: 'room-runtime', action: 'cmd' }, 'high')
      return { ok: true }
    })
    expect(recorded.logs[0]?.traceId).toBe(recorded.spans[0]?.traceId)
    expect(JSON.parse(lines[0]!).trace_id).toBe(recorded.spans[0]?.traceId)
  })
})
