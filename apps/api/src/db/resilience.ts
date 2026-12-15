/**
 * How the API waits on Postgres (docs/v9/ARCHITECTURE.md, Server: Effect, where I/O fails). A repository is an Effect on
 * the `Db` of basalt-server's pool whose database failures are defects (`Effect.orDie`); `guarded` runs one or a
 * transaction of them and sorts a failure into `DbUnavailable` for a connection that failed or timed out, which is
 * retried, and `DbDefect` for anything else, which is a bug and never retried.
 */
import { isDatabaseUnavailable } from 'basalt-server/effect/db'
import * as Cause from 'effect/Cause'
import * as Data from 'effect/Data'
import type * as Duration from 'effect/Duration'
import * as Effect from 'effect/Effect'
import { isTagged } from 'effect/Predicate'
import * as Schedule from 'effect/Schedule'

/** Postgres could not be reached, or a statement took longer than `STATEMENT_TIMEOUT`. */
export class DbUnavailable extends Data.TaggedError('DbUnavailable')<{ readonly cause: unknown }> {}

/** A statement failed for a reason other than the connection: a bug, reported once, never retried. */
export class DbDefect extends Data.TaggedError('DbDefect')<{ readonly cause: unknown }> {}

export type DbError = DbUnavailable | DbDefect

/** Longest wait on one statement or transaction before it counts as an outage. */
const STATEMENT_TIMEOUT = '10 seconds'

/** Whether a failure or defect came from the database layer: Drizzle's query error or `effect/sql`'s. */
const isDatabaseFailure = (error: unknown) =>
  isTagged(error, 'EffectDrizzleQueryError') || isTagged(error, 'SqlError')

/**
 * Runs repository effects (and `Transactions.run` of them): a database failure, which a repository leaves as a defect,
 * becomes a typed error, and a statement that waits longer than `STATEMENT_TIMEOUT` an outage. Interruption and the
 * work's own typed errors pass unchanged.
 */
export const guarded = <A, E, R>(
  work: Effect.Effect<A, E, R>,
  timeout: Duration.Input = STATEMENT_TIMEOUT,
): Effect.Effect<A, E | DbError, R> =>
  work.pipe(
    Effect.timeoutOrElse({
      duration: timeout,
      orElse: () => Effect.fail(new DbUnavailable({ cause: 'statement timeout' })),
    }),
    Effect.catchCause((cause): Effect.Effect<never, E | DbError> => {
      if (Cause.hasInterruptsOnly(cause)) return Effect.failCause(cause)
      const failure = Cause.squash(cause)
      // The work's own typed errors (a refusal) pass; so does nothing else: a defect that is no database failure is a
      // bug of a repository, answered as one, so a job or a route reports it and carries on.
      if (!isDatabaseFailure(failure) && Cause.hasFails(cause)) return Effect.failCause(cause)
      return Effect.fail(
        isDatabaseFailure(failure) && isDatabaseUnavailable(failure)
          ? new DbUnavailable({ cause: failure })
          : new DbDefect({ cause: failure }),
      )
    }),
  )

/**
 * Exponential from 100 ms, never more than 5 s apart, jittered so the rooms of one process do not retry in step.
 * Retries only an outage: a `DbDefect` ends the effect at once.
 */
const backoff = Schedule.min([
  Schedule.exponential('100 millis'),
  Schedule.spaced('5 seconds'),
]).pipe(Schedule.jittered)

const outage = (error: unknown) => error instanceof DbUnavailable

/** For a write that must land: retried for as long as the outage lasts. */
export const retryWhileDown = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
  Effect.retry(effect, { schedule: backoff, while: outage })

/** How long someone waiting on an answer (a claim, an HTTP route) waits out an outage before being told. */
const BRIEF_WAIT = '2 seconds'

/** For a caller who is waiting: retried for `BRIEF_WAIT`, then the outage is the answer. */
export const retryBriefly = <A, E, R>(effect: Effect.Effect<A, E, R>) =>
  Effect.retry(effect, {
    schedule: Schedule.max([backoff, Schedule.during(BRIEF_WAIT)]),
    while: outage,
  })
