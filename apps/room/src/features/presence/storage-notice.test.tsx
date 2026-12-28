import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'

registerDom()

const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')

beforeAll(registerDom)
afterAll(unregisterDom)

const NOTICE = 'This browser keeps nothing for this site.'
// The toasts alone: the screen reader announcer writes the same words into the body on a real timer.
const told = () =>
  [...document.querySelectorAll('[data-slot="toast"]')].filter((toast) =>
    toast.textContent?.includes(NOTICE),
  ).length

describe('a browser that keeps nothing', () => {
  test('is told once, after the seat is taken', async () => {
    const world = createWorld()
    const seat = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: 'ada',
      keepsStorage: false,
    })
    expect(told()).toBe(0)

    await seat.type(seat.byId('name-input'), 'Ada')
    await seat.submit(seat.byId('name-input'))
    await world.advance(1000)
    expect(told()).toBe(1)
    await seat.unmount()
  })

  test('a browser that keeps its storage is told nothing', async () => {
    const world = createWorld()
    const seat = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: 'grace',
      profile: 'Ada',
    })
    await world.advance(1000)
    expect(told()).toBe(0)
    await seat.unmount()
  })
})
