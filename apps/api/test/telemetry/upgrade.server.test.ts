/**
 * A room socket's upgrade leaves one server span with the status it was answered with, and the address lookup under it
 * is its child (docs/v9/ARCHITECTURE.md, Measurement), against a real Postgres.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test'
import { ATTR, SPAN } from '@fpp/telemetry/names'
import {
  freePort,
  recordingTelemetry,
  startTestCluster,
  type TestCluster,
  until,
} from 'basalt-server/test'
import { SpanKind, SpanStatusCode } from 'basalt-server/telemetry'
import { createRoom, prepare, startApi } from '../api.ts'
import { join, ORIGIN, upgradeStatus } from '../contract/client.ts'

let cluster: TestCluster

beforeAll(async () => {
  cluster = await startTestCluster()
  await (await prepare(cluster.url)).close()
}, 60_000)

afterAll(async () => {
  await cluster?.stop()
})

test('each upgrade leaves one server span with its status, and the address lookup under it', async () => {
  // Before the runtime is built: its tracer is the process's provider at that moment.
  const recording = recordingTelemetry()
  try {
    const api = await startApi(cluster.url, await freePort(), {
      env: { OTEL_EXPORTER_OTLP_ENDPOINT: 'http://127.0.0.1:4318' },
    })
    try {
      const upgrades = () => recording.spans.filter((span) => span.name === SPAN.UPGRADE)
      const statements = () =>
        recording.spans.filter((span) =>
          String(span.attributes['db.query.text']).includes('primary_slug'),
        )
      // The span ends after the answer is on its way.
      const next = async (answered: Promise<unknown>) => {
        const before = upgrades().length
        await answered
        await until(() => upgrades().length > before, 'the upgrade span', 5_000)
        expect(upgrades().length).toBe(before + 1)
        return upgrades().at(-1)!
      }
      const upgrade = (slug: string, origin: string) =>
        upgradeStatus(api.port, `/api/ws/${slug}`, origin)
      const answered = (span: ReturnType<typeof upgrades>[number]) => [
        span.kind,
        span.attributes[ATTR.HTTP_METHOD],
        span.attributes[ATTR.HTTP_ROUTE],
        span.attributes[ATTR.HTTP_STATUS],
        span.status.code,
      ]
      const expected = (status: number, code = SpanStatusCode.UNSET) => [
        SpanKind.SERVER,
        'GET',
        '/api/ws/:slug',
        status,
        code,
      ]

      const slug = await createRoom(api, 'zebra-crossing')
      const seated = join(api.ws(slug), { name: 'Ada' })
      const accepted = await next(seated)
      expect(answered(accepted)).toEqual(expected(101))
      expect(statements().map((span) => span.parentSpanId)).toContain(accepted.spanId)
      // What the socket does later is not part of its upgrade.
      await until(
        () => recording.spans.some((span) => span.name === SPAN.HELLO),
        'the hello span',
        10_000,
      )
      expect(recording.spans.find((span) => span.name === SPAN.HELLO)?.parentSpanId).toBeUndefined()
      ;(await seated).client.close()

      expect(answered(await next(upgrade(slug, 'https://refused.invalid')))).toEqual(expected(403))
      const nowhere = await next(upgrade('leads-nowhere', ORIGIN))
      expect(answered(nowhere)).toEqual(expected(404))
      expect(statements().map((span) => span.parentSpanId)).toContain(nowhere.spanId)
      const plain = next(
        fetch(`http://127.0.0.1:${api.port}/api/ws/${slug}`, { headers: { origin: ORIGIN } }),
      )
      expect(answered(await plain)).toEqual(expected(426))

      await cluster.halt()
      // An address this process never resolved cannot be looked up now.
      const away = await next(upgrade('nobody-remembers', ORIGIN))
      expect(answered(away)).toEqual(expected(503, SpanStatusCode.ERROR))
      await cluster.resume()

      // The route is the pattern, never the path.
      const exported = JSON.stringify(recording.spans.map((span) => [span.name, span.attributes]))
      for (const address of [slug, 'leads-nowhere', 'nobody-remembers'])
        expect(exported).not.toContain(address)
    } finally {
      await api.stop()
    }
  } finally {
    recording.stop()
  }
}, 60_000)
