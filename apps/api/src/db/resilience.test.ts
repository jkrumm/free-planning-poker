import { expect, test } from 'bun:test'
import * as Cause from 'effect/Cause'
import * as Effect from 'effect/Effect'
import * as Exit from 'effect/Exit'
import * as Fiber from 'effect/Fiber'
import { TestClock } from 'effect/testing'
import { serialQueue } from '../core/serial-queue.ts'
import {
  DbDefect,
  DbUnavailable,
  type DbError,
  guarded,
  isConnectionError,
  retryBriefly,
  retryWhileDown,
} from './resilience.ts'

const wrapped = (cause: unknown) => Object.assign(new Error('Failed query: select 1'), { cause })

/** A Drizzle query error as the pool's `effect/sql` raises it: its cause is a Cause whose failure is a SqlError. */
const queryFailed = (reason: unknown) => ({
  _tag: 'EffectDrizzleQueryError',
  message: 'Failed query: select 1',
  cause: {
    reasons: [{ _tag: 'Fail', error: { _tag: 'SqlError', message: 'query failed', reason } }],
  },
})

test('an outage is told apart from a bug, through the causes Drizzle wraps the driver in', () => {
  const outages = [
    { code: 'ECONNRESET' },
    { code: 'ECONNREFUSED' },
    { code: '08006' },
    { code: '57P01' },
    { code: '57014' },
  ]
  for (const cause of outages) expect(isConnectionError(wrapped(cause))).toBe(true)
  const bugs = [{ code: '23505' }, { code: '42P01' }, new TypeError('x is undefined'), 'a string']
  for (const cause of bugs) expect(isConnectionError(wrapped(cause))).toBe(false)
})

test('an effect/sql failure is an outage when its reason is a lost connection, and a bug otherwise', () => {
  expect(
    isConnectionError(queryFailed({ _tag: 'ConnectionError', message: 'connection refused' })),
  ).toBe(true)
  expect(
    isConnectionError(queryFailed({ _tag: 'StatementTimeoutError', message: 'statement timeout' })),
  ).toBe(true)
  expect(
    isConnectionError(queryFailed({ _tag: 'ConstraintError', message: 'duplicate key' })),
  ).toBe(false)
  expect(isConnectionError(queryFailed({ _tag: 'SqlSyntaxError', message: 'syntax error' }))).toBe(
    false,
  )
})

/** The failure of an effect that failed (a defect squashes to its value), or a test failure when it did not. */
const failureOf = async <E>(effect: Effect.Effect<unknown, E>) => {
  const exit = await Effect.runPromiseExit(effect)
  if (Exit.isSuccess(exit)) throw new Error('expected a failure')
  return Cause.squash(exit.cause)
}

test('guarded sorts a database defect by its kind: a lost connection is an outage, any other statement failure a bug', async () => {
  const lost = queryFailed({ _tag: 'ConnectionError', message: 'connection refused' })
  const outage = await failureOf(guarded(Effect.die(lost)))
  expect(outage).toBeInstanceOf(DbUnavailable)
  expect((outage as DbUnavailable).cause).toBe(lost)
  const constraint = queryFailed({ _tag: 'ConstraintError', message: 'duplicate key' })
  const bug = await failureOf(guarded(Effect.die(constraint)))
  expect(bug).toBeInstanceOf(DbDefect)
  expect((bug as DbDefect).cause).toBe(constraint)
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
