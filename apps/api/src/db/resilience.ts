/**
 * How the API waits on Postgres (docs/v9/ARCHITECTURE.md, Server: Effect, where I/O fails). A repository is an Effect on
 * the `Db` of basalt-server's pool whose database failures are defects (`Effect.orDie`); `guarded` runs one or a
 * transaction of them and sorts a failure into `DbUnavailable` for a connection that failed or timed out, which is
 * retried, and `DbDefect` for anything else, which is a bug and never retried.
 */
import * as Cause from 'effect/Cause'
import * as Data from 'effect/Data'
import * as Effect from 'effect/Effect'
import { isTagged } from 'effect/Predicate'
import * as Schedule from 'effect/Schedule'

/** Postgres could not be reached, or a statement took longer than `STATEMENT_TIMEOUT`. */
export class DbUnavailable extends Data.TaggedError('DbUnavailable')<{ readonly cause: unknown }> {}

/** A statement failed for a reason other than the connection: a bug, reported once, never retried. */
export class DbDefect extends Data.TaggedError('DbDefect')<{ readonly cause: unknown }> {}

/**
 * A transaction the work refuses by throwing one: it rolls back, and the refusal is an answer for the caller, in the
 * error channel, never retried and never reported as a bug.
 */
export class Refusal extends Data.TaggedError('Refusal')<{ readonly reason: string }> {}

export type DbError = DbUnavailable | DbDefect | Refusal

/** Longest wait on one statement or transaction before it counts as an outage. */
const STATEMENT_TIMEOUT = '10 seconds'

/** SQLSTATE class 08 (connection exception), 57P01 to 57P03 (the server shut down or is starting), 57014 (cancelled). */
const CONNECTION_STATE = /^(08|57P0[123]|57014)/
/** Node's codes for a socket that failed, and the pool's own for a connection it could not open in time. */
const CONNECTION_CODE = /^(ECONN|EPIPE|ETIMEDOUT|ENOTFOUND|EAI_AGAIN)/
/** The tags of `effect/sql`'s reasons that mean the connection, not the statement, failed. */
const CONNECTION_TAGS = ['ConnectionError', 'StatementTimeoutError'] as const

const isCause = (value: object): value is Cause.Cause<unknown> => 'reasons' in value

/** Whether an error (or one of its causes: Drizzle wraps `effect/sql`'s, which wraps the driver's) says the connection failed. */
export function isConnectionError(error: unknown): boolean {
  const queue: unknown[] = [error]
  for (let seen = 0; seen < 24 && queue.length > 0; seen += 1) {
    const next = queue.shift()
    if (typeof next !== 'object' || next === null) continue
    if (isCause(next)) {
      for (const reason of next.reasons) queue.push('error' in reason ? reason.error : reason)
      continue
    }
    if (CONNECTION_TAGS.some((tag) => isTagged(next, tag))) return true
    const { code, errno, cause, reason } = next as Record<string, unknown>
    if (typeof code === 'string' && (CONNECTION_STATE.test(code) || CONNECTION_CODE.test(code)))
      return true
    if (typeof errno === 'string' && CONNECTION_CODE.test(errno)) return true
    queue.push(cause, reason)
  }
  return false
}

/** Whether a failure or defect came from the database layer: Drizzle's query error or `effect/sql`'s. */
const isDatabaseFailure = (error: unknown) =>
  isTagged(error, 'EffectDrizzleQueryError') || isTagged(error, 'SqlError')

/**
 * Runs repository effects (and `Transactions.run` of them): a database failure, which a repository leaves as a defect,
 * becomes a typed error, and a statement that waits longer than `STATEMENT_TIMEOUT` an outage. Interruption and the
 * work's own typed errors pass unchanged.
 */
export const guarded = <A, E, R>(work: Effect.Effect<A, E, R>): Effect.Effect<A, E | DbError, R> =>
  work.pipe(
    Effect.timeoutOrElse({
      duration: STATEMENT_TIMEOUT,
      orElse: () => Effect.fail(new DbUnavailable({ cause: 'statement timeout' })),
    }),
    Effect.catchCause((cause): Effect.Effect<never, E | DbError> => {
      if (Cause.hasInterruptsOnly(cause)) return Effect.failCause(cause)
      const failure = Cause.squash(cause)
      if (!isDatabaseFailure(failure)) return Effect.failCause(cause)
      return Effect.fail(
        isConnectionError(failure)
          ? new DbUnavailable({ cause: failure })
          : new DbDefect({ cause: failure }),
      )
    }),
  )

/**
 * Exponential from 100 ms, never more than 5 s apart, jittered so the rooms of one process do not retry in step.
 * Retries only an outage: a `DbDefect` or a `Refusal` ends the effect at once.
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
