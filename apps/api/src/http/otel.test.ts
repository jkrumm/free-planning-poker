import { afterEach, describe, expect, test } from 'bun:test'
import { ATTR, SERVICE } from '@fpp/telemetry/names'
import { LOG_LIMITS, logsPayload, readLogs } from '@fpp/telemetry/otlp'
import { freePort } from 'basalt-server/test'
import { HEALTHY, NO_MESSAGES, NO_ROOMS, NO_STATS, IGNORE_FAILURES } from '../../test/support.ts'
import { deadUrl, startUpstream } from '../../test/upstream.ts'
import { createBrowserLogs } from '../app/browser-logs.ts'
import { createApp } from './app.ts'

const ORIGIN = 'https://room.test'

const stops: (() => Promise<void>)[] = []
afterEach(async () => {
  for (const stop of stops.splice(0)) await stop()
})

async function collector(answer = 200) {
  const started = await startUpstream(await freePort(), answer)
  stops.push(() => started.stop())
  return started
}

const failures: unknown[] = []

function appWith(url: string | undefined) {
  failures.length = 0
  return createApp({
    build: { version: 'test', commit: 'abc1234' },
    rooms: NO_ROOMS,
    stats: NO_STATS,
    messages: NO_MESSAGES,
    browserLogs: createBrowserLogs({
      collector: url,
      environment: 'prod',
      now: () => 5000,
      failed: (error) => failures.push(error),
    }),
    origins: new Set([ORIGIN]),
    client: () => 'client-a',
    health: HEALTHY,
    failed: IGNORE_FAILURES,
  })
}

const FIREFOX = 'Mozilla/5.0 (X; rv:145.0) Gecko/20100101 Firefox/145.0 zq7-agent'

const post = (app: ReturnType<typeof appWith>, body: string, origin = ORIGIN) =>
  app.handle(
    new Request('http://localhost/api/otel', {
      method: 'POST',
      headers: { origin, 'content-type': 'application/json', 'user-agent': FIREFOX },
      body,
    }),
  )

/** What a browser would send, claiming to be somebody else. */
const BODY = logsPayload(
  [
    {
      time: 1000,
      severity: 'high',
      body: 'window error failed',
      attributes: {
        [ATTR.COMPONENT]: 'window',
        [ATTR.ROOM_ID]: 'zq7-slug',
        [ATTR.ROUTE]: '/room/zq7-slug',
        [ATTR.BUILD]: 'zq7-build',
      },
    },
  ],
  { 'service.name': 'zq7-somebody', 'host.name': 'zq7-host' },
  'zq7-scope',
)

describe('POST /api/otel', () => {
  test('forwards the records as fpp-room, whatever resource the browser sent', async () => {
    const upstream = await collector()
    const response = await post(appWith(upstream.url), BODY)
    expect(response.status).toBe(204)
    expect(upstream.received).toHaveLength(1)
    const [sent] = upstream.received
    expect(sent?.path).toBe('/v1/logs')
    expect(sent?.contentType).toBe('application/json')
    expect(sent?.body).not.toContain('zq7')
    const resource = JSON.parse(sent!.body).resourceLogs[0].resource.attributes
    expect(resource).toContainEqual({ key: 'service.name', value: { stringValue: SERVICE.room } })
    // No build of its own: the server's commit (abc1234) is not this tab's.
    expect(resource.map((pair: { key: string }) => pair.key)).not.toContain('service.version')
    // The browser's family and version are read here, and are not among what `readLogs` takes from a sender.
    expect(sent!.body).toContain('"fpp.browser.family","value":{"stringValue":"firefox"}')
    expect(sent!.body).toContain('"fpp.browser.major","value":{"intValue":145}')
    expect(readLogs(sent!.body, 0)?.[0]?.attributes).toEqual({ [ATTR.COMPONENT]: 'window' })
  })

  test.each([SERVICE.room, SERVICE.site])(
    'an error sent with an older build keeps that build (%s)',
    async (service) => {
      const upstream = await collector()
      const body = logsPayload(
        [
          {
            time: 1,
            severity: 'high',
            body: 'window error failed',
            attributes: { [ATTR.BUILD]: '0ad0001', [ATTR.ROUTE]: '/room/:slug' },
          },
        ],
        { 'service.name': service },
        'scope',
      )
      expect((await post(appWith(upstream.url), body)).status).toBe(204)
      const resource = JSON.parse(upstream.received[0]!.body).resourceLogs[0].resource.attributes
      expect(resource).toContainEqual({ key: 'service.name', value: { stringValue: service } })
      expect(resource).toContainEqual({ key: 'service.version', value: { stringValue: '0ad0001' } })
    },
  )

  test('a record’s trace id reaches the collector, one that is no trace id does not', async () => {
    const upstream = await collector()
    const app = appWith(upstream.url)
    const traceId = '0af7651916cd43dd8448eb211c80319c'
    for (const given of [traceId, 'zz']) {
      const record = {
        time: 1,
        severity: 'low',
        body: 'b',
        attributes: {},
        traceId: given,
      } as const
      expect((await post(app, logsPayload([record], {}, 'scope'))).status).toBe(204)
    }
    const forwarded = upstream.received.map(
      (request) => JSON.parse(request.body).resourceLogs[0].scopeLogs[0].logRecords[0].traceId,
    )
    expect(forwarded).toEqual([traceId, undefined])
  })

  test('with no collector configured it answers 204 and sends nothing', async () => {
    const response = await post(appWith(undefined), BODY)
    expect(response.status).toBe(204)
    expect(failures).toEqual([])
  })

  test('a body over the limit is 413 and is not forwarded', async () => {
    const upstream = await collector()
    const response = await post(appWith(upstream.url), 'x'.repeat(LOG_LIMITS.bytes + 1))
    expect(response.status).toBe(413)
    expect(upstream.received).toHaveLength(0)
  })

  test('another origin is 403, a body that is no logs 400', async () => {
    const app = appWith(undefined)
    expect((await post(app, BODY, 'https://elsewhere.test')).status).toBe(403)
    expect((await post(app, '{"resourceLogs":[]}')).status).toBe(400)
  })

  test('a client past its limit is 429 with retry-after', async () => {
    const app = appWith(undefined)
    for (let index = 0; index < 120; index++) expect((await post(app, BODY)).status).toBe(204)
    const refused = await post(app, BODY)
    expect(refused.status).toBe(429)
    expect(refused.headers.get('retry-after')).toBe('600')
  })

  test('a collector that refuses is recorded, and the browser still gets 204', async () => {
    const upstream = await collector(500)
    expect((await post(appWith(upstream.url), BODY)).status).toBe(204)
    expect(failures).toEqual([new Error('the collector answered 500')])
  })

  test('an unreachable collector is recorded, and the browser still gets 204', async () => {
    expect((await post(appWith(deadUrl(await freePort())), BODY)).status).toBe(204)
    expect(failures).toHaveLength(1)
    expect(String(failures[0])).toContain('the collector was unreachable:')
  })
})
