import { afterAll, beforeAll, describe, expect, jest, test } from 'bun:test'
import { act } from 'react'
import { registerDom, unregisterDom } from '../../../test/dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, joinGuest, openSeat } = await import('../../../test/harness.tsx')

beforeAll(registerDom)
afterAll(unregisterDom)

/** The titles of the toasts on screen; one that is on its way out is not. */
const toasts = () =>
  [...document.querySelectorAll('[data-slot="toast"]:not([data-ending-style])')].map(
    (toast) => toast.querySelector('[data-slot="toast-title"]')?.textContent,
  )

/** A person's app, past the quiet time after its own welcome. `block` keeps the tests' addresses apart. */
async function seated(block: number, options: { readonly notices?: boolean } = {}) {
  const world = createWorld()
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: `198.19.${block}.1`,
    profile: 'Ann',
    ...(options.notices === false
      ? { remember: (store) => store.prefs.set({ ...store.prefs.get(), notices: false }) }
      : {}),
  })
  await world.advance(6000)
  const join = async (
    name: string,
    host: number,
    storage?: Parameters<typeof joinGuest>[1]['storage'],
  ) => {
    const guest = joinGuest(world, {
      name,
      ip: `198.19.${block}.${host}`,
      ...(storage === undefined ? {} : { storage }),
    })
    await world.advance(200)
    return guest
  }
  const run = async (task: () => unknown) => {
    await act(async () => void task())
    await world.advance(500)
  }
  return { world, ann, join, run }
}

describe('join and leave notices (docs/v9/UX.md)', () => {
  test('a new seat is one toast that names it; a welcome and a resume are none', async () => {
    const { world, ann, join, run } = await seated(1)
    expect(toasts()).toEqual([])
    const ben = await join('Ben', 2)
    expect(toasts()).toEqual(['Ben joined'])
    await world.advance(10_000)
    expect(toasts()).toEqual([])
    await run(() => ben.drop())
    await world.advance(10_000)
    const back = await join('Ben', 2, ben.storage)
    expect(back.index()).toBe(ben.client.state.getSnapshot().view!.self)
    expect(toasts()).toEqual([])
    await run(() => back.client.send({ type: 'seat.leave', payload: {} }))
    expect(toasts()).toEqual(['Ben left'])
    await ann.unmount()
  })

  test('joins in one burst are one toast that names one and counts the others', async () => {
    const { ann, join } = await seated(2)
    await join('Cleo', 2)
    await join('Dan', 3)
    await join('Eve', 4)
    expect(toasts()).toEqual(['Cleo and 2 others joined'])
    await ann.unmount()
  })

  test('a removal stays until it is dismissed, a join does not', async () => {
    const { world, ann, join, run } = await seated(3)
    // The toast host counts a toast's five seconds on the page's own timers, which the world's clock does not move.
    jest.useFakeTimers()
    const fay = await join('Fay', 2)
    await world.advance(3000)
    const gus = await join('Gus', 3)
    await run(() => fay.client.send({ type: 'seat.kick', payload: { seat: gus.index() } }))
    expect(toasts()).toContain('Gus was removed')
    await world.advance(60_000)
    await act(async () => void jest.advanceTimersByTime(60_000))
    jest.useRealTimers()
    expect(toasts()).toEqual(['Gus was removed'])
    await ann.unmount()
  })

  test('nothing is said in the five seconds after one’s own welcome', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '198.19.5.1',
      profile: 'Ann',
    })
    joinGuest(world, { name: 'Hal', ip: '198.19.5.2' })
    await world.advance(500)
    expect(toasts()).toEqual([])
    await ann.unmount()
  })

  test('with the setting off no toast of any kind is shown', async () => {
    const { ann, join, run } = await seated(4, { notices: false })
    const ida = await join('Ida', 2)
    const jan = await join('Jan', 3)
    await run(() => ida.client.send({ type: 'seat.kick', payload: { seat: jan.index() } }))
    await run(() => ida.client.send({ type: 'seat.leave', payload: {} }))
    expect(toasts()).toEqual([])
    await ann.unmount()
  })
})
