/**
 * A log record that carries an error leaves without the error's message (rule `telemetry.md`): a database error's message
 * holds the row, and the lifecycle's own records carry the error they failed on. The processors are the ones
 * `startTelemetry` takes.
 */
import { expect, test } from 'bun:test'
import { ATTR } from '@fpp/telemetry/names'
import { recordingTelemetry } from 'basalt-server/test'
import { logs } from 'basalt-server/telemetry'
import { parseEnv } from '../../src/env.ts'
import { telemetryOptions } from '../../src/telemetry.ts'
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
