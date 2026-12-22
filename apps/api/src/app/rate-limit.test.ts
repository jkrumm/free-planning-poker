import { expect, test } from 'bun:test'
import { ADDRESSES_PER_CLIENT, createAddressLimit, createRateLimit } from './rate-limit.ts'

const MINUTE = 60_000

test('the fourth submission of one client within the window waits for the first to leave it', () => {
  let now = 0
  const limit = createRateLimit({ now: () => now })
  expect(limit.take('a')).toBeUndefined()
  now += MINUTE
  expect(limit.take('a')).toBeUndefined()
  now += MINUTE
  expect(limit.take('a')).toBeUndefined()
  now += MINUTE
  // The first was at 0; the window is 10 minutes and it is now minute 3.
  expect(limit.take('a')).toBe(7 * 60)
  expect(limit.take('b')).toBeUndefined()
  now = 10 * MINUTE
  expect(limit.take('a')).toBeUndefined()
})

test('a refused attempt is not counted, so waiting out the answer is enough', () => {
  let now = 0
  const limit = createRateLimit({ now: () => now, perClient: 1 })
  expect(limit.take('a')).toBeUndefined()
  expect(limit.take('a')).toBe(600)
  now = 600_000
  expect(limit.take('a')).toBeUndefined()
})

test('thirty submissions overall in the window stop every client, whoever sent them', () => {
  const limit = createRateLimit({ now: () => 0 })
  for (let index = 0; index < 30; index++) expect(limit.take(`client-${index}`)).toBeUndefined()
  expect(limit.take('someone-new')).toBe(600)
})

test('a client that never returns leaves nothing behind once its window has passed', () => {
  let now = 0
  const limit = createRateLimit({ now: () => now, overall: 1 })
  expect(limit.take('gone')).toBeUndefined()
  now = 11 * MINUTE
  expect(limit.take('next')).toBeUndefined()
  // Only 'next' counts toward the overall cap now: 'gone' was swept.
  expect(limit.take('third')).toBe(600)
})

/** A limit whose client `a` has asked for all the addresses it may, one a second from 0 s. */
function spent() {
  const clock = { now: 0 }
  const limit = createAddressLimit({ now: () => clock.now })
  for (let nth = 0; nth < ADDRESSES_PER_CLIENT; nth += 1) {
    clock.now = nth * 1000
    expect(limit.ask('a', `room-${nth}`)).toBeUndefined()
  }
  return { clock, limit }
}

test('the 101st different address waits for the oldest to leave the window; one asked before is free', () => {
  const { clock, limit } = spent()
  clock.now = 100_000
  expect(limit.ask('a', 'one-more')).toBe(500)
  expect(limit.ask('b', 'one-more')).toBeUndefined()
  // Asked again, the first address stays for ten more minutes, and the second is the oldest now.
  expect(limit.ask('a', 'room-0')).toBeUndefined()
  expect(limit.ask('a', 'one-more')).toBe(501)
  clock.now = 10 * MINUTE + 1000
  expect(limit.ask('a', 'one-more')).toBeUndefined()
  expect(limit.ask('a', 'and-another')).toBe(1)
})

test('a client that cannot be told apart is not counted', () => {
  const limit = createAddressLimit({ now: () => 0 })
  for (let nth = 0; nth <= ADDRESSES_PER_CLIENT; nth += 1)
    expect(limit.ask(null, `room-${nth}`)).toBeUndefined()
})
