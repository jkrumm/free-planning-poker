import { expect, test } from 'bun:test';

import { opentelemetry } from '@elysiajs/opentelemetry';
import {
  InMemorySpanExporter,
  SimpleSpanProcessor,
} from '@opentelemetry/sdk-trace-base';
import { Elysia, t } from 'elysia';

import { ScrubbingSpanProcessor } from './span-scrubber';
import { telemetryConfig } from './telemetry';

test('every production span processor sits behind the scrubber', () => {
  expect(telemetryConfig.spanProcessors.length).toBeGreaterThan(0);
  for (const processor of telemetryConfig.spanProcessors) {
    expect(processor).toBeInstanceOf(ScrubbingSpanProcessor);
  }
});

// Runs through the real plugin, so an upgrade that records the same data under
// these keys, or the value under a new key, fails here.
test('spans of the Elysia plugin carry no body, header, IP or query', async () => {
  const exporter = new InMemorySpanExporter();
  const app = new Elysia()
    .use(
      opentelemetry({
        spanProcessors: [
          new ScrubbingSpanProcessor(new SimpleSpanProcessor(exporter)),
        ],
      }),
    )
    .post('/leave', () => ({ answer: 'secret-response' }), {
      body: t.Object({ roomId: t.Number(), userId: t.String() }),
    })
    .listen(0);

  try {
    const response = await fetch(
      `http://localhost:${app.server!.port}/leave?username=secret-query`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-forwarded-for': '203.0.113.7',
          referer: 'https://example.com/room/secret-referer',
          cookie: 'session=secret-cookie',
        },
        body: JSON.stringify({ roomId: 1, userId: 'secret-body' }),
      },
    );
    expect(response.status).toBe(200);
    await response.text();

    // The root span ends after the response has been sent.
    const findRoot = () =>
      exporter.getFinishedSpans().find((span) => span.name === 'POST /leave');
    for (let i = 0; i < 100 && !findRoot(); i++) await Bun.sleep(10);

    const root = findRoot();
    expect(root?.attributes['http.route']).toBe('/leave');
    expect(root?.attributes['http.response.status_code']).toBe(200);
    expect(root?.attributes['url.full']).toEndWith('/leave');

    const exported = JSON.stringify(
      exporter.getFinishedSpans().map((span) => span.attributes),
    );
    expect(exported).not.toContain('secret-');
    expect(exported).not.toContain('203.0.113.7');
  } finally {
    await app.stop();
  }
});
