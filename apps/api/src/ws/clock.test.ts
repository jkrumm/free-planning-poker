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

test('calls run by time, then by scheduling order; a cancelled head is skipped and a throwing call is reported', async () => {
  const failed: unknown[] = []
  const clock = timerClock({ now: () => 10, failed: (error) => failed.push(error) })
  const ran: string[] = []
  const thrown = new Error('one call')
  await new Promise<void>((resolve) => {
    const head = clock.schedule(1, () => ran.push('cancelled'))
    clock.schedule(5, () => {
      ran.push('last')
      resolve()
    })
    clock.schedule(3, () => ran.push('first of 3'))
    clock.schedule(3, () => {
      throw thrown
    })
    clock.schedule(3, () => ran.push('third of 3'))
    clock.cancel(head)
  })
  expect(ran).toEqual(['first of 3', 'third of 3', 'last'])
  expect(failed).toEqual([thrown])
})
