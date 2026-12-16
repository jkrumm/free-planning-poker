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
import { SpanKind, SpanStatusCode, withSpan } from 'basalt-server/telemetry'
import { parseEnv } from '../../src/env.ts'
import { createApiTelemetry } from '../../src/telemetry.ts'
import { serveBun } from '../../src/ws/bun.transport.ts'
import { composeApi, createRoom, prepare, startApi } from '../api.ts'
import { join, ORIGIN, upgradeStatus } from '../contract/client.ts'
import { ENV } from '../support.ts'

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

test('the socket opens outside its upgrade span: its later work is no part of it', async () => {
  const recording = recordingTelemetry()
  try {
    const env = parseEnv({ ...ENV, DATABASE_URL: cluster.url, ALLOWED_ORIGINS: ORIGIN })
    const api = await composeApi(env, { now: Date.now, telemetry: createApiTelemetry(env) })
    const { clock } = api.options.ports
    let armed = 0
    const server = await serveBun({
      ...api.options,
      hostname: '127.0.0.1',
      port: await freePort(),
      ports: {
        ...api.options.ports,
        // The first socket arms the heartbeat from its open handler: a span made there shows what it runs in.
        clock: {
          ...clock,
          schedule: (at, run) => {
            armed += 1
            void withSpan('probe', {}, () => undefined)
            return clock.schedule(at, run)
          },
        },
      },
    })
    try {
      const slug = await createRoom({
        http: (path, init) =>
          fetch(`http://127.0.0.1:${server.port}/api${path}`, {
            ...init,
            headers: { 'content-type': 'application/json', origin: ORIGIN },
          }),
      } as Parameters<typeof createRoom>[0])
      const before = armed
      const { client } = await join(`ws://127.0.0.1:${server.port}/api/ws/${slug}`, { name: 'Ada' })
      client.close()
      expect(armed).toBeGreaterThan(before)
      const probes = recording.spans.filter((span) => span.name === 'probe')
      expect(probes.length).toBeGreaterThan(0)
      const upgrade = recording.spans.find((span) => span.name === SPAN.UPGRADE)!
      expect(probes.map((span) => span.parentSpanId)).not.toContain(upgrade.spanId)
    } finally {
      await server.stop()
      await api.close()
    }
  } finally {
    recording.stop()
  }
}, 30_000)
