import { expect, test } from 'bun:test'
import { RUNTIME_LIMITS } from '@fpp/room-core/server'
import {
  ADDRESS_ATTEMPTS,
  NO_ATTEMPTS,
  PAUSE_MS,
  refused,
  sending,
  WINDOW_MS,
  type Attempts,
} from './attempts.ts'

const wrongAt = (times: readonly number[]): Attempts =>
  times.reduce((attempts, time) => refused(sending(attempts), time), NO_ATTEMPTS)

test('the limits are the runtime’s', () => {
  expect([ADDRESS_ATTEMPTS, WINDOW_MS, PAUSE_MS]).toEqual([
    RUNTIME_LIMITS.addressAttempts,
    RUNTIME_LIMITS.attemptWindowMs,
    RUNTIME_LIMITS.attemptBlockMs,
  ])
})

test('the fifth refusal within a minute starts a pause of a minute', () => {
  expect(wrongAt([0, 1, 2, 3]).pausedUntil).toBe(0)
  expect(wrongAt([0, 1, 2, 3, 4])).toEqual({ wrong: [], pausedUntil: 4 + PAUSE_MS, sent: false })
})

test('a refusal older than a minute no longer counts', () => {
  expect(wrongAt([0, 1, 2, 3, WINDOW_MS]).pausedUntil).toBe(0)
})

test('one answer counts once, however often it is read', () => {
  const once = refused(NO_ATTEMPTS, 1)
  expect(refused(once, 2)).toBe(once)
})
