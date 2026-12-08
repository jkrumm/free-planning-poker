/** The room's time is the server's (docs/v9/ARCHITECTURE.md, Client): a device whose clock is off counts as the others do. */
import { afterAll, beforeAll, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '../../test/dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../test/harness.tsx')

beforeAll(registerDom)
afterAll(unregisterDom)

test("a device 40 s ahead of the server counts the round's time from the server's clock", async () => {
  const world = createWorld()
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.1',
    profile: 'Ann',
    ahead: 40_000,
  })
  expect(ann.byId('elapsed').textContent).toContain('0:00')
  await world.advance(5_000)
  expect(ann.byId('elapsed').textContent).toContain('0:05')
  await ann.unmount()
})
