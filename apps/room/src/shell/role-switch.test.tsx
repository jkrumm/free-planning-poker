import { afterAll, beforeAll, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import type { Tab } from '../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { press, table, cardOf, pressed } = await import('../../test/helpers.ts')
const { ADDRESS, createWorld, joinGuest, openSeat } = await import('../../test/harness.tsx')

beforeAll(registerDom)
afterAll(unregisterDom)

test('the switch beside the hand changes the own role and back, without opening a panel', async () => {
  const { world, seats, close } = await table(['Ann'], 71)
  const [ann] = seats as [Tab]
  // The People panel closed, so nothing but the hand holds the switch.
  await press(world, '\\')
  expect(ann.maybeById('role-toggle')).toBeNull()
  await ann.click(cardOf(ann, '5'))
  expect(ann.byId('hand-role').textContent).toBe('Spectate')

  await ann.click(ann.byId('hand-role'))
  expect(ann.maybeById('deck')).toBeNull()
  expect(ann.byId('hand-role').textContent).toBe('Become a player')
  expect(ann.container.querySelector('[data-slot="panel-rail-panel"]')).toBeNull()
  expect(document.querySelector('[role="dialog"]')).toBeNull()

  await ann.click(ann.byId('hand-role'))
  expect(ann.maybeById('deck')).not.toBeNull()
  expect(ann.byId('hand-role').textContent).toBe('Spectate')
  expect(pressed(ann)).toEqual([])
  await close()
})

test('W swaps between player and spectator, and the palette lists the swap for the seat as it is', async () => {
  const { world, seats, close } = await table(['Ann'], 72)
  const [ann] = seats as [Tab]
  await press(world, 'w')
  expect(ann.byId('hand-role').textContent).toBe('Become a player')

  await press(world, '?')
  expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Become a player')
  await press(world, 'Escape')

  await press(world, 'w')
  expect(ann.byId('hand-role').textContent).toBe('Spectate')
  await close()
})

test("at a full table the hand's Play says why nobody can take a card", async () => {
  const world = createWorld()
  const BLOCK = 73
  const first = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: `198.18.${BLOCK}.1`,
    profile: 'Ann',
  })
  const others = Array.from({ length: 29 }, (_, index) =>
    joinGuest(world, { name: `Guest ${index}`, ip: `198.19.${BLOCK}.${index + 2}` }),
  )
  await world.advance(2_000)
  const late = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: `198.18.${BLOCK}.40`,
    profile: 'Ben',
  })
  expect(late.byId('hand-role').textContent).toBe('Become a player')

  await late.click(late.byId('hand-role'))
  expect(late.byId('room-notice').textContent).toContain('All 30 player seats are taken')

  await late.unmount()
  for (const other of others) other.client.dispose()
  await first.unmount()
})
