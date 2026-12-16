import { expect, test } from 'bun:test'
import { AsyncLocalStorage } from 'node:async_hooks'
import { timerClock } from './clock.ts'

test('a call does not run in the async context of whoever armed the timer', async () => {
  // A span travels this way. One timer serves every call, so a context it kept would reach all later calls.
  const span = new AsyncLocalStorage<string>()
  const clock = timerClock({
    now: Date.now,
    failed: (error) => {
      throw error
    },
  })
  const seen: (string | undefined)[] = []
  await new Promise<void>((resolve) => {
    span.run('hello', () =>
      clock.schedule(Date.now(), () => {
        seen.push(span.getStore())
        span.run('hold', () =>
          clock.schedule(Date.now(), () => {
            seen.push(span.getStore())
            resolve()
          }),
        )
      }),
    )
  })

  expect(seen).toEqual([undefined, undefined])
})
