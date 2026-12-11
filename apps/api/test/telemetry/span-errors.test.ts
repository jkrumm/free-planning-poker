/**
 * A span Effect records as failed leaves without its error's message (rule `telemetry.md`): a database error's message
 * holds the row. The processor is the one `startTelemetry` takes.
 */
import { expect, test } from 'bun:test'
import { ATTR } from '@fpp/telemetry/names'
import { recordingTelemetry } from 'basalt-server/test'
import { tracingLayer } from 'basalt-server/effect/tracing'
import { SpanStatusCode } from 'basalt-server/telemetry'
import * as Effect from 'effect/Effect'
import { parseEnv } from '../../src/env.ts'
import { telemetryOptions } from '../../src/telemetry.ts'
import { ENV } from '../support.ts'

const MARK = 'Zq7RowMark'

test('a failed Effect span keeps its type and frames and loses the message', async () => {
  // The processors `startTelemetry` takes, run on the spans before they are recorded.
  const options = telemetryOptions(
    parseEnv({ ...ENV, OTEL_EXPORTER_OTLP_ENDPOINT: 'http://127.0.0.1:4318' }),
  )
  const recording = recordingTelemetry({ spanProcessors: options?.spanProcessors })
  try {
    const failing = Effect.fail(new Error(`duplicate key (name)=(${MARK})`)).pipe(
      Effect.withSpan('job.test'),
      Effect.ignore,
    )
    await Effect.runPromise(failing.pipe(Effect.provide(tracingLayer)))

    const [span] = recording.spans
    expect(JSON.stringify([span?.status, span?.events])).not.toContain(MARK)
    expect(span?.status.code).toBe(SpanStatusCode.ERROR)
    const [exception] = span?.events ?? []
    expect(exception?.attributes[ATTR.EXCEPTION_TYPE]).toBe('Error')
    expect(exception?.attributes[ATTR.EXCEPTION_STACKTRACE]).toMatch(/^at .*span-errors\.test\.ts/)
  } finally {
    recording.stop()
  }
})
