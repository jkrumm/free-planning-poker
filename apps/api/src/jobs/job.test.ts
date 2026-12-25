import { expect, test } from 'bun:test'
import { recordingTelemetry } from 'basalt-server/test'
import { testRuntime } from 'basalt-server/test/effect'
import * as Effect from 'effect/Effect'
import { scheduledJob } from './job.ts'

const HOUR = 3_600_000

/** The job on a test clock, with what it reported. */
const start = async <E>(run: Effect.Effect<unknown, E>) => {
  const reported: unknown[] = []
  const job = scheduledJob({
    name: 'test',
    every: '1 hour',
    run,
    failed: (error) => reported.push(error),
  })
  const clock = await testRuntime(job, { start: '2026-01-01T00:00:00Z' })
  await clock.advance(0)
  return { ...clock, reported }
}

test('runs at once, then once a period', async () => {
  let runs = 0
  const job = await start(Effect.sync(() => (runs += 1)))
  expect(runs).toBe(1)
  await job.advance(HOUR - 1)
  expect(runs).toBe(1)
  await job.advance(1)
  expect(runs).toBe(2)
  await job.runtime.dispose()
})

test('a failed run is reported with its error, and the next one runs', async () => {
  const broken = new Error('broken')
  let runs = 0
  const job = await start(
    Effect.suspend(() => ((runs += 1), runs === 1 ? Effect.fail(broken) : Effect.void)),
  )
  await job.advance(HOUR)
  expect(runs).toBe(2)
  expect(job.reported).toEqual([broken])
  await job.runtime.dispose()
})

test('closing ends a run that is still waiting, and reports nothing', async () => {
  let ended = false
  // What a run does while Postgres is away: it waits for as long as that lasts.
  const job = await start(
    Effect.never.pipe(Effect.onInterrupt(() => Effect.sync(() => (ended = true)))),
  )
  await job.runtime.dispose()
  expect(ended).toBe(true)
  expect(job.reported).toEqual([])
})

test('a run that a drain ends is not counted as a failed one', async () => {
  const recording = recordingTelemetry()
  try {
    const job = await start(Effect.never)
    await job.runtime.dispose()
    const counted = (await recording.metrics()).filter((point) => point.name === 'basalt.job.runs')
    expect(counted).toEqual([])
  } finally {
    recording.stop()
  }
})
