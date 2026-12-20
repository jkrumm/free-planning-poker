/**
 * A log record that carries an error leaves without the error's message (rule `telemetry.md`): a database error's message
 * holds the row, and the lifecycle's own records carry the error they failed on. The processors are the ones
 * `startTelemetry` takes.
 */
import { expect, test } from 'bun:test'
import { ATTR } from '@fpp/telemetry/names'
import { recordingTelemetry } from 'basalt-server/test'
import { testRuntime } from 'basalt-server/test/effect'
import { logs } from 'basalt-server/telemetry'
import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'
import * as Logger from 'effect/Logger'
import { effectTelemetryLayer } from '../../src/app/compose.ts'
import { parseEnv } from '../../src/env.ts'
import { scheduledJob } from '../../src/jobs/job.ts'
import { createApiTelemetry, telemetryOptions } from '../../src/telemetry.ts'
import { ENV } from '../support.ts'

const MARK = 'Zq7RowMark'

test("a log record keeps an error's type and frames and loses the message", () => {
  const options = telemetryOptions(
    parseEnv({ ...ENV, OTEL_EXPORTER_OTLP_ENDPOINT: 'http://127.0.0.1:4318' }),
  )
  const recording = recordingTelemetry({ logRecordProcessors: options?.logRecordProcessors })
  try {
    logs
      .getLogger('job.test')
      .emit({ body: 'boot failed', exception: new Error(`duplicate key (name)=(${MARK})`) })

    const [record] = recording.logs
    expect(JSON.stringify(record?.attributes)).not.toContain(MARK)
    expect(record?.attributes[ATTR.EXCEPTION_TYPE]).toBe('Error')
    expect(record?.attributes[ATTR.EXCEPTION_STACKTRACE]).toMatch(/^\s*at .*log-errors\.test\.ts/)
  } finally {
    recording.stop()
  }
})

test("a failed job's log records hold no error message, an Effect.log of its cause included", async () => {
  const env = parseEnv({ ...ENV, OTEL_EXPORTER_OTLP_ENDPOINT: 'http://127.0.0.1:4318' })
  const recording = recordingTelemetry({
    logRecordProcessors: telemetryOptions(env)?.logRecordProcessors,
  })
  try {
    const { server } = createApiTelemetry(env)
    const broken = new Error(`duplicate key (name)=(${MARK})`, {
      cause: new Error(`Key (name)=(${MARK}) already exists.`),
    })
    const job = await testRuntime(
      scheduledJob({
        name: 'test',
        every: '1 hour',
        run: Effect.die(broken).pipe(
          Effect.tapCause((cause) => Effect.logError('job failed', cause)),
        ),
        failed: (error) => server.recordError(error, { component: 'test', action: 'run' }, 'high'),
      }).pipe(
        Layer.provide(effectTelemetryLayer),
        // No console lines from the test; the layer under test adds its logger to what is left.
        Layer.provide(Logger.layer([])),
      ),
      { start: '2026-01-01T00:00:00Z' },
    )
    await job.advance(0)
    await job.runtime.dispose()

    expect(recording.logs.length).toBe(2)
    expect(JSON.stringify(recording.logs.map((log) => [log.body, log.attributes]))).not.toContain(
      MARK,
    )
    for (const log of recording.logs) {
      expect(log.attributes[ATTR.EXCEPTION_TYPE]).toBe('Error')
      expect(log.traceId).toMatch(/^[0-9a-f]{32}$/)
    }
  } finally {
    recording.stop()
  }
})
