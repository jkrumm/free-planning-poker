import { expect, test } from 'bun:test'
import { EffectDrizzleQueryError } from 'drizzle-orm/effect-core'
import * as Cause from 'effect/Cause'
import * as Effect from 'effect/Effect'
import * as Exit from 'effect/Exit'
import * as Fiber from 'effect/Fiber'
import {
  ConnectionError,
  ConstraintError,
  SqlError,
  SqlSyntaxError,
  StatementTimeoutError,
  UnknownError,
} from 'effect/sql/SqlError'
import { TestClock } from 'effect/testing'
import { serialQueue } from '../core/serial-queue.ts'
import {
  DbDefect,
  DbUnavailable,
  type DbError,
  guarded,
  retryBriefly,
  retryWhileDown,
} from './resilience.ts'

/** A Drizzle query error as the pool raises it: its cause is a Cause whose failure is `effect/sql`'s SqlError. */
const queryFailed = (reason: SqlError['reason']) =>
  new EffectDrizzleQueryError({
    query: 'select 1',
    params: [],
    cause: Cause.fail(new SqlError({ reason })),
  })

/** The reason of a failure the driver has no class for: its cause carries the SQLSTATE or the socket's code. */
const coded = (code: string) =>
  new UnknownError({ cause: Object.assign(new Error(code), { code }) })

/** The failure of an effect that failed (a defect squashes to its value), or a test failure when it did not. */
const failureOf = async <E>(effect: Effect.Effect<unknown, E>) => {
  const exit = await Effect.runPromiseExit(effect)
  if (Exit.isSuccess(exit)) throw new Error('expected a failure')
  return Cause.squash(exit.cause)
}

test('guarded sorts a database defect by its kind: a lost connection or a cancelled statement is an outage, any other statement failure a bug', async () => {
  const lost = new Error('connection refused')
  const outages = [
    queryFailed(new ConnectionError({ cause: lost })),
    queryFailed(new StatementTimeoutError({ cause: lost })),
    ...['08006', '57P01', '57P03', '57014', 'ECONNRESET', 'ECONNREFUSED', 'ENOTFOUND'].map((code) =>
      queryFailed(coded(code)),
    ),
    // A transaction's own statements (begin, commit) fail without Drizzle around them.
    new SqlError({ reason: new ConnectionError({ cause: lost }) }),
  ]
  const bugs = [
    queryFailed(new ConstraintError({ cause: lost })),
    queryFailed(new SqlSyntaxError({ cause: lost })),
    queryFailed(coded('22P02')),
  ]
  for (const [failures, kind] of [
    [outages, DbUnavailable],
    [bugs, DbDefect],
  ] as const) {
    for (const failure of failures) {
      const sorted = await failureOf(guarded(Effect.die(failure)))
      expect(sorted).toBeInstanceOf(kind)
      expect((sorted as DbError).cause).toBe(failure)
    }
  }
})

test('guarded passes an interrupt and a typed error unchanged, and answers any other defect as a bug', async () => {
  const exit = await Effect.runPromiseExit(guarded(Effect.interrupt))
  expect(Exit.isFailure(exit) && Cause.hasInterruptsOnly(exit.cause)).toBe(true)
  const refusal = { _tag: 'Refusal' as const }
  expect(await failureOf(guarded(Effect.fail(refusal)))).toBe(refusal)
  const bug = new TypeError('x is undefined')
  const answered = await failureOf(guarded(Effect.die(bug)))
  expect(answered).toBeInstanceOf(DbDefect)
  expect((answered as DbDefect).cause).toBe(bug)
})

/** An effect that fails with `error` on its first `failures` runs and then succeeds; `attempts` counts the runs. */
const flaky = (failures: number, error: DbError) => {
  let attempts = 0
  const effect = Effect.suspend((): Effect.Effect<string, DbError> => {
    attempts += 1
    return attempts <= failures ? Effect.fail(error) : Effect.succeed('landed')
  })
  return { effect, attempts: () => attempts }
}

test('retryWhileDown retries an outage until the write lands, and a bug at once', async () => {
  await Effect.runPromise(
    Effect.gen(function* () {
      const outage = flaky(2, new DbUnavailable({ cause: 'down' }))
      const fiber = yield* Effect.forkChild(retryWhileDown(outage.effect))
      yield* TestClock.adjust('1 minute')
      expect(yield* Fiber.join(fiber)).toBe('landed')
      expect(outage.attempts()).toBe(3)

      const bug = flaky(1, new DbDefect({ cause: 'bug' }))
      expect(yield* Effect.flip(retryWhileDown(bug.effect))).toBeInstanceOf(DbDefect)
      expect(bug.attempts()).toBe(1)
    }).pipe(Effect.provide(TestClock.layer())),
  )
})

test('retryBriefly retries an outage for its two seconds, then gives the outage as the answer; a bug at once', async () => {
  await Effect.runPromise(
    Effect.gen(function* () {
      const outage = flaky(Number.POSITIVE_INFINITY, new DbUnavailable({ cause: 'down' }))
      const fiber = yield* Effect.forkChild(Effect.flip(retryBriefly(outage.effect)))
      yield* TestClock.adjust('1 minute')
      expect(yield* Fiber.join(fiber)).toBeInstanceOf(DbUnavailable)
      expect(outage.attempts()).toBeGreaterThan(1)

      const bug = flaky(1, new DbDefect({ cause: 'bug' }))
      expect(yield* Effect.flip(retryBriefly(bug.effect))).toBeInstanceOf(DbDefect)
      expect(bug.attempts()).toBe(1)
    }).pipe(Effect.provide(TestClock.layer())),
  )
})

test('the serial queue keeps the order per key, survives a failure, and lets other keys pass', async () => {
  const queue = serialQueue()
  const order: string[] = []
  const { promise: held, resolve: release } = Promise.withResolvers<void>()
  const first = queue.run('a', async () => {
    await held
    order.push('a1')
  })
  const failing = queue.run('a', () => Promise.reject(new Error('boom')))
  const third = queue.run('a', async () => {
    order.push('a3')
  })
  await queue.run('b', async () => {
    order.push('b1')
  })
  release()
  await first
  await expect(failing).rejects.toThrow('boom')
  await third
  await queue.idle()
  expect(order).toEqual(['b1', 'a1', 'a3'])
  expect(await Effect.runPromise(Effect.succeed('effect runs here'))).toBe('effect runs here')
})
