import { expect, test } from 'bun:test'
import { Effect, Fiber } from 'effect'
import * as TestClock from 'effect/testing/TestClock'
import {
  DbDefect,
  DbUnavailable,
  isConnectionError,
  Refusal,
  retryBriefly,
  retryWhileDown,
  serialQueue,
} from './resilience.ts'

const wrapped = (cause: unknown) => Object.assign(new Error('Failed query: select 1'), { cause })

test('an outage is told apart from a bug, through the causes Drizzle wraps the driver in', () => {
  const outages = [
    { code: 'ERR_POSTGRES_CONNECTION_CLOSED' },
    { code: 'ERR_POSTGRES_CONNECTION_REFUSED' },
    { code: 'ERR_POSTGRES_IDLE_TIMEOUT' },
    { code: 'ERR_POSTGRES_SERVER_ERROR', errno: '57P01' },
    { code: 'ERR_POSTGRES_SERVER_ERROR', errno: '08006' },
    { code: 'ECONNRESET' },
    new Error('connection must be a PostgresSQLConnection'),
  ]
  for (const cause of outages) expect(isConnectionError(wrapped(cause))).toBe(true)
  const bugs = [
    { code: 'ERR_POSTGRES_SERVER_ERROR', errno: '23505' },
    { code: 'ERR_POSTGRES_SERVER_ERROR', errno: '42P01' },
    new TypeError('x is undefined'),
    'a string',
  ]
  for (const cause of bugs) expect(isConnectionError(wrapped(cause))).toBe(false)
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
  expect(failing).rejects.toThrow('boom')
  await third
  await queue.idle()
  expect(order).toEqual(['b1', 'a1', 'a3'])
  expect(await Effect.runPromise(Effect.succeed('effect runs here'))).toBe('effect runs here')
})

/** A program on a test clock: time moves only when it says so, in steps small enough for each wake-up to run. */
const onTestClock = <A, E>(program: Effect.Effect<A, E>) =>
  Effect.runPromise(program.pipe(Effect.provide(TestClock.layer())))
const pass = (seconds: number) =>
  Effect.forEach(Array.from({ length: seconds * 10 }), () => TestClock.adjust('100 millis'))

/** An effect that fails with `error` until its `succeedAt`th call, counting the calls. */
const flaky = <E>(error: E, succeedAt = Number.POSITIVE_INFINITY) => {
  const calls = { count: 0 }
  const effect = Effect.suspend(() => {
    calls.count += 1
    return calls.count >= succeedAt ? Effect.succeed('landed') : Effect.fail(error)
  })
  return { calls, effect }
}

test('a caller who waits retries an outage for about 2 s of backoff, then gets the outage as the answer', () =>
  onTestClock(
    Effect.gen(function* () {
      const down = flaky(new DbUnavailable({ cause: 'down' }))
      const fiber = yield* Effect.forkChild(Effect.flip(retryBriefly(down.effect)))
      yield* pass(1)
      expect(down.calls.count).toBeGreaterThan(1)
      yield* pass(3)
      const asked = down.calls.count
      yield* pass(10)
      expect(down.calls.count).toBe(asked)
      expect(asked).toBeLessThan(40)
      expect(yield* Fiber.join(fiber)).toBeInstanceOf(DbUnavailable)
    }),
  ))

test('a write that must land retries for as long as the outage lasts, and lands when Postgres is back', () =>
  onTestClock(
    Effect.gen(function* () {
      const down = flaky(new DbUnavailable({ cause: 'down' }), 12)
      const fiber = yield* Effect.forkChild(retryWhileDown(down.effect))
      yield* pass(60)
      expect(down.calls.count).toBe(12)
      expect(yield* Fiber.join(fiber)).toBe('landed')
    }),
  ))

test('a bug or a refusal is never retried', () =>
  onTestClock(
    Effect.gen(function* () {
      for (const error of [new DbDefect({ cause: 'bug' }), new Refusal({ reason: 'no' })]) {
        const failing = flaky(error)
        const fiber = yield* Effect.forkChild(Effect.flip(retryWhileDown(failing.effect)))
        yield* pass(1)
        expect(yield* Fiber.join(fiber)).toBe(error)
        expect(failing.calls.count).toBe(1)
      }
    }),
  ))
