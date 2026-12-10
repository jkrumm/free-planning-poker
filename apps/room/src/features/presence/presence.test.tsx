import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, jest, test } from 'bun:test'
import { act } from 'react'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, joinGuest, openSeat } = await import('../../../test/harness.tsx')

beforeAll(registerDom)
afterAll(unregisterDom)

const opened: { unmount: () => Promise<void> }[] = []
// The toast host counts a toast's five seconds on the page's own timers, which the world's clock does not move.
beforeEach(() => void jest.useFakeTimers())
afterEach(async () => {
  for (const seat of opened.splice(0)) await seat.unmount()
  jest.useRealTimers()
})

/** The titles of the toasts on screen; one that is on its way out is not. */
const toasts = () =>
  [...document.querySelectorAll('[data-slot="toast"]:not([data-ending-style])')].map(
    (toast) => toast.querySelector('[data-slot="toast-title"]')?.textContent,
  )

/** A person's app. `block` keeps the tests' addresses apart. */
async function app(block: number, options: { readonly notices?: boolean } = {}) {
  const world = createWorld()
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: `198.19.${block}.1`,
    profile: 'Ann',
    ...(options.notices === false
      ? { remember: (store) => store.prefs.set({ ...store.prefs.get(), notices: false }) }
      : {}),
  })
  opened.push(ann)
  /** Time on the world's clock and on the page's. */
  const elapse = async (ms: number) => {
    await world.advance(ms)
    await act(async () => void jest.advanceTimersByTime(ms))
  }
  const join = async (name: string, host: number) => {
    const guest = joinGuest(world, { name, ip: `198.19.${block}.${host}` })
    await world.advance(200)
    return guest
  }
  const run = async (task: () => unknown) => {
    await act(async () => void task())
    await world.advance(500)
  }
  return { world, elapse, join, run }
}

/** Past the quiet time after the app's own welcome. */
async function seated(block: number, options: { readonly notices?: boolean } = {}) {
  const room = await app(block, options)
  await room.elapse(6000)
  return room
}

describe('join and leave notices (docs/v9/UX.md)', () => {
  test('a new seat is one toast that a burst grows; none for one’s own welcome or the time after it', async () => {
    const { elapse, join, run } = await app(1)
    await join('Hal', 2)
    expect(toasts()).toEqual([])
    await elapse(6000)
    const ben = await join('Ben', 3)
    expect(toasts()).toEqual(['Ben joined'])
    await join('Cleo', 4)
    expect(toasts()).toEqual(['Ben and 1 other joined'])
    await elapse(10_000)
    expect(toasts()).toEqual([])
    await run(() => ben.client.send({ type: 'seat.leave', payload: {} }))
    expect(toasts()).toEqual(['Ben left'])
  })

  test('a removal stays until it is dismissed, a join does not', async () => {
    const { elapse, join, run } = await seated(3)
    const fay = await join('Fay', 2)
    await elapse(3000)
    const gus = await join('Gus', 3)
    await run(() => fay.client.send({ type: 'seat.kick', payload: { seat: gus.index() } }))
    expect(toasts()).toContain('Gus was removed')
    await elapse(60_000)
    expect(toasts()).toEqual(['Gus was removed'])
  })

  test('with the setting off no toast of any kind is shown', async () => {
    const { join, run } = await seated(4, { notices: false })
    const ida = await join('Ida', 2)
    const jan = await join('Jan', 3)
    await run(() => ida.client.send({ type: 'seat.kick', payload: { seat: jan.index() } }))
    await run(() => ida.client.send({ type: 'seat.leave', payload: {} }))
    expect(toasts()).toEqual([])
  })
})
