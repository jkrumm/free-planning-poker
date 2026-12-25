/**
 * How a job of the API runs: basalt-server's job runner, at once and then once a period, each run a span `job.<name>`
 * of its own trace. The runner makes a run uninterruptible; these are `interruptible`, because a run waits out an
 * outage (`retryWhileDown`) and would otherwise hold the drain until Postgres is back. A run a drain ends is neither
 * reported nor counted.
 */
import { jobLayer } from 'basalt-server/effect'
import * as Cause from 'effect/Cause'
import type * as Duration from 'effect/Duration'
import * as Effect from 'effect/Effect'
import * as Schedule from 'effect/Schedule'

export const scheduledJob = <E, R>(job: {
  readonly name: string
  readonly every: Duration.Input
  /** One run; a failure or defect reaches `failed` and the next run happens anyway. */
  readonly run: Effect.Effect<unknown, E, R>
  readonly failed: (error: unknown) => void
}) =>
  jobLayer({
    name: job.name,
    schedule: Schedule.fixed(job.every),
    immediate: true,
    run: job.run,
    interruptible: true,
    report: (cause) => Effect.sync(() => job.failed(Cause.squash(cause))),
  })
