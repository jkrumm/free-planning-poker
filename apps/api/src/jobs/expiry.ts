/**
 * The hourly sweep (docs/v9/ARCHITECTURE.md, Server: Expiry): live snapshots past their lifetime, and estimating days
 * older than 13 months, the schema's one scheduled deletion. Nothing here deletes a room, a round or a vote.
 */
import { JOB } from '@fpp/telemetry/names'
import * as Effect from 'effect/Effect'
import { guarded, retryWhileDown } from '../db/resilience.ts'
import { sweepSnapshots } from '../db/rooms.ts'
import { deleteEstimatingDaysBefore } from '../db/visitors.ts'
import { scheduledJob } from './job.ts'

const SWEEP_EVERY = '1 hour'

/** One sweep; what it deleted. An outage waits. */
const sweepOnce = (deps: { readonly now: () => Date }) =>
  retryWhileDown(
    guarded(
      Effect.gen(function* () {
        const now = deps.now()
        return {
          snapshots: yield* sweepSnapshots({ now }),
          visitorDays: yield* deleteEstimatingDaysBefore({ now }),
        }
      }),
    ),
  )

/** Sweeps at once, then every hour, until its scope closes. A bug is reported and the next sweep runs anyway. */
export const expiryJob = (
  deps: Parameters<typeof sweepOnce>[0] & { readonly failed: (error: unknown) => void },
) =>
  scheduledJob({
    name: JOB.EXPIRY,
    every: SWEEP_EVERY,
    run: sweepOnce(deps),
    failed: deps.failed,
  })
