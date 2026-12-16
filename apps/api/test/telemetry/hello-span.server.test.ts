/**
 * A hello reads as one trace (docs/v9/ARCHITECTURE.md, Measurement): the statements of the room's claim and the events
 * of the load and the join are inside its span, against a real Postgres.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test'
import { ATTR, EVENT, SPAN } from '@fpp/telemetry/names'
import {
  freePort,
  recordingTelemetry,
  startTestDatabase,
  type TestDatabase,
  until,
} from 'basalt-server/test'
import { SpanKind } from 'basalt-server/telemetry'
import { createRoom, prepare, startApi } from '../api.ts'
import { join } from '../contract/client.ts'

let cluster: TestDatabase

beforeAll(async () => {
  cluster = await startTestDatabase()
  await (await prepare(cluster.url)).close()
}, 60_000)

afterAll(async () => {
  await cluster?.stop()
})

test("a first hello's span holds the claim's statements and the load and join events", async () => {
  // Before the runtime is built: its tracer is the process's provider at that moment.
  const recording = recordingTelemetry()
  try {
    // With an endpoint the facade records; no SDK is started here, so nothing is sent there.
    const api = await startApi(cluster.url, await freePort(), {
      env: { OTEL_EXPORTER_OTLP_ENDPOINT: 'http://127.0.0.1:4318' },
    })
    try {
      const { client } = await join(api.ws(await createRoom(api)), { name: 'Ada' })
      const spans = () => recording.spans
      await until(() => spans().some((span) => span.name === SPAN.HELLO), 'the hello span', 10_000)
      client.close()

      const hello = spans().find((span) => span.name === SPAN.HELLO)!
      const under = (id: string | undefined): boolean =>
        id === hello.spanId ||
        (id !== undefined && under(spans().find((span) => span.spanId === id)?.parentSpanId))
      const statements = spans().filter(
        (span) => span.kind === SpanKind.CLIENT && under(span.parentSpanId),
      )
      // The claim takes the room with one statement that raises the epoch.
      expect(JSON.stringify(statements.map((span) => span.attributes))).toContain('room_snapshot')

      for (const name of [EVENT.ROOM_LOADED, EVENT.SEAT_JOINED]) {
        const record = recording.logs.find((log) => log.attributes[ATTR.EVENT_NAME] === name)
        expect([name, record?.traceId]).toEqual([name, hello.traceId])
      }
    } finally {
      await api.stop()
    }
  } finally {
    recording.stop()
  }
}, 30_000)
