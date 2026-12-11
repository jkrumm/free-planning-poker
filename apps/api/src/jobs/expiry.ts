/**
 * The hourly sweep (docs/v9/ARCHITECTURE.md, Server: Expiry): live snapshots past their lifetime, and estimating days
 * older than 13 months, the schema's one scheduled deletion. Nothing here deletes a room, a round or a vote.
 */
import { SPAN } from '@fpp/telemetry/names'
import * as Effect from 'effect/Effect'
import * as Schedule from 'effect/Schedule'
import { guarded, retryWhileDown } from '../db/resilience.ts'
import { sweepSnapshots } from '../db/rooms.ts'
import { deleteEstimatingDaysBefore } from '../db/visitors.ts'

const SWEEP_EVERY = '1 hour'

/** One sweep; what it deleted. An outage waits, a bug is reported and the next sweep runs anyway. */
const sweepOnce = (deps: { readonly now: () => Date; readonly failed: (error: unknown) => void }) =>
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
  ).pipe(
    Effect.withSpan(SPAN.JOB_EXPIRY, { root: true }),
    Effect.catch((error) =>
      Effect.sync(() => {
        deps.failed(error)
        return { snapshots: 0, visitorDays: 0 }
      }),
    ),
  )

/** Sweeps at once, then every hour, until its scope closes. */
export const expiryJob = (deps: Parameters<typeof sweepOnce>[0]) =>
  sweepOnce(deps).pipe(Effect.repeat(Schedule.spaced(SWEEP_EVERY)), Effect.asVoid)
