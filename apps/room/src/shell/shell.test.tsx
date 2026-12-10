import { afterAll, beforeAll, expect, test } from 'bun:test'
import { act as flush } from 'react'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../test/harness.tsx')
const { found } = await import('../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

test('two seats join by link, vote, and see every value only after the reveal', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.1' })
  // A device without a name asks for one first.
  await ann.type(ann.byId('name-input'), 'Ann')
  await ann.submit(ann.byId('join-room'))
  expect(ann.byId('status').dataset['status']).toBe('live')

  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.2', profile: 'Ben' })
  expect(ben.byId('status').dataset['status']).toBe('live')
  expect(
    ann.allById('seat').map((seat) => seat.querySelector('[data-testid="seat-name"]')?.textContent),
  ).toEqual(['Ann', 'Ben'])

  await ann.click(ann.allById('card').find((card) => card.dataset['card'] === '5')!)
  await ben.click(ben.allById('card').find((card) => card.dataset['card'] === '8')!)
  const votes = (seat: typeof ann) => seat.allById('seat-vote').map((vote) => vote.textContent)
  // Before the reveal each seat knows who voted and nothing else: no value on the other seat's page.
  expect(votes(ben)).toEqual(['voted', 'voted'])
  expect(ben.byId('round').dataset['state']).toBe('voting')

  await ann.click(ann.byId('centre-reveal'))
  expect(ann.byId('round').dataset['state']).toBe('revealed')
  expect(votes(ann)).toEqual(['5', '8'])
  expect(votes(ben)).toEqual(['5', '8'])
  expect(
    [...ben.byId('result').querySelectorAll<HTMLElement>('[data-face]')].map(
      (card) => card.dataset['face'],
    ),
  ).toEqual(['5', '8'])

  await ann.click(ann.allById('decide-card').find((card) => card.dataset['card'] === '5')!)
  expect(ben.byId('final-value-result').dataset['card']).toBe('5')
  await ann.unmount()
  await ben.unmount()
})

test('a deliberate leave shows no notice and no seat given up: the room goes to /room', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.4', profile: 'Ann' })
  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.5', profile: 'Ben' })
  expect(ben.byId('status').dataset['status']).toBe('live')
  await flush(async () => ben.byId('leave').click())
  await world.advance(500)
  expect(ben.address()).toBe('/room')
  expect(ben.maybeById('notice')).toBeNull()
  expect(ben.text()).not.toContain('The room did not accept that')
  expect(ben.text()).not.toContain('while you were away')
  await ann.unmount()
  await ben.unmount()
})

test('Home is a deliberate leave: the others see "left" at once, not a seat that is reconnecting', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.6', profile: 'Ann' })
  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.7', profile: 'Ben' })
  expect(ann.allById('seat')).toHaveLength(2)
  await ben.click(ben.byId('home'))
  expect(ben.address()).toBe('/room')
  expect(ann.allById('seat')).toHaveLength(1)
  // The seat is given up, not held: the grace and the hold pass and nothing of it comes back.
  await world.advance(10_000)
  expect(ann.allById('seat')).toHaveLength(1)
  await ann.unmount()
  await ben.unmount()
})

test('a closed page keeps the seat for its grace: only Home is a leave', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.8', profile: 'Ann' })
  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.9', profile: 'Ben' })
  await ben.unmount()
  await world.advance(10_000)
  expect(ann.allById('seat')).toHaveLength(2)
  await ann.unmount()
})

test('Home in one tab keeps the seat while another tab of the device still sits in the room', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.12', profile: 'Ann' })
  const device = 'ben-laptop'
  const ben = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.13',
    profile: 'Ben',
    device,
  })
  const second = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: '192.0.2.14',
    profile: 'Ben',
    device,
  })
  expect(ann.allById('seat')).toHaveLength(3)
  await ben.click(ben.byId('home'))
  expect(ben.address()).toBe('/room')
  await world.advance(1_000)
  expect(ann.allById('seat')).toHaveLength(3)
  // The other tab is alone now: its Home gives the seat up.
  await second.click(second.byId('home'))
  expect(ann.allById('seat')).toHaveLength(2)
  await ann.unmount()
  await ben.unmount()
  await second.unmount()
})

test('a kick waits for the kicker to confirm; cancel sends nothing, and the removed may take a seat again', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.10', profile: 'Ann' })
  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.11', profile: 'Ben' })
  await ann.click(ann.byId('kick'))
  expect(found('kick-dialog')?.textContent).toContain('Remove Ben from the room?')
  await ann.click(found('kick-cancel')!)
  expect(found('kick-dialog')).toBeNull()
  expect(ben.byId('status').dataset['status']).toBe('live')
  await ann.click(ann.byId('kick'))
  await ann.click(found('kick-confirm')!)
  expect(ben.byId('status').dataset['status']).toBe('kicked')
  await ben.click(ben.byId('rejoin'))
  expect(ben.byId('status').dataset['status']).toBe('live')
  expect(ann.allById('seat')).toHaveLength(2)
  await ann.unmount()
  await ben.unmount()
})

test('every page sets its tab title from a message', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: '/room', ip: '192.0.2.11', profile: 'Ann' })
  expect(document.title).toBe('Free Planning Poker')
  await ann.choose(ann.byId('language'), 'de')
  await ann.navigate('/room')
  expect(document.title).toBe('Free Planning Poker')
  await ann.choose(ann.byId('language'), 'en')
  const pending = new Promise<never>(() => {})
  const waiting = await openSeat(world, {
    path: '/room/new',
    ip: '192.0.2.12',
    fetch: () => pending,
  })
  expect(document.title).toBe('Creating your room…')
  await waiting.unmount()
  const room = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.13', profile: 'Ben' })
  expect(document.title).toBe('Test room')
  await room.unmount()
  await ann.unmount()
})
