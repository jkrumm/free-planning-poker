import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act } from 'react'
import { registerDom, unregisterDom } from '../../test/dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../test/harness.tsx')
const { anywhere, cardOf, found, press, stateOf } = await import('../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

const path = `/room/${ADDRESS}`

/** A phone beside a laptop: the phone is the seat the test reads. */
const pair = async (block: number) => {
  const world = createWorld()
  const phone = await openSeat(world, {
    path,
    ip: `198.51.100.${block}`,
    profile: 'Ann',
    width: 360,
  })
  const ben = await openSeat(world, { path, ip: `198.51.100.${block + 1}`, profile: 'Ben' })
  const close = async () => {
    await phone.unmount()
    await ben.unmount()
  }
  return { world, phone, ben, close }
}

/** The ids of the entries the dock's menu offers now, which render outside the seat's container. */
const entries = async (
  world: ReturnType<typeof createWorld>,
  phone: Awaited<ReturnType<typeof openSeat>>,
) => {
  await phone.click(phone.byId('phone-more'))
  const ids = [...document.querySelectorAll<HTMLElement>('[role=menuitem]')].map((item) =>
    item.dataset['panel'] === undefined ? item.dataset['testid'] : item.dataset['panel'],
  )
  await press(world, 'Escape')
  return ids
}

describe('below 700 px the room is a bar, a strip, the table and a dock', () => {
  test('the dock counts who is here and its primary is the next step', async () => {
    const { phone, ben, close } = await pair(1)
    expect(phone.byId('phone-bar')).toBeDefined()
    expect(phone.byId('phone-dock')).toBeDefined()
    expect(phone.byId('status').dataset['status']).toBe('live')
    const people = phone.byId('phone-people')
    expect([people.dataset['present'], people.dataset['seated']]).toEqual(['2', '2'])
    expect(phone.byId('vote-meter').textContent).toBe('0 of 2')
    expect((phone.byId('reveal') as HTMLButtonElement).disabled).toBe(true)
    await phone.click(cardOf(phone, '5'))
    await ben.click(cardOf(ben, '8'))
    expect(phone.byId('vote-meter').textContent).toBe('2 of 2')
    await phone.click(phone.byId('reveal'))
    expect(stateOf(phone)).toBe('revealed')
    expect(phone.maybeById('reveal')).toBeNull()
    expect(phone.maybeById('vote-meter')).toBeNull()
    await phone.click(phone.byId('phone-outcome'))
    expect(anywhere('result').textContent).toContain('5')
    await close()
  })

  test('the dock menu holds the rest of the round, the panels and the settings', async () => {
    const { world, phone, ben, close } = await pair(11)
    expect(await entries(world, phone)).toEqual([
      'phone-reset',
      'topics',
      'insights',
      'open-settings',
    ])
    await phone.click(cardOf(phone, '5'))
    expect(await entries(world, phone)).toContain('clear-vote')
    // Two cards apart: a consensus would decide the round, and a decided round is not voted again.
    await ben.click(cardOf(ben, '8'))
    await phone.click(phone.byId('reveal'))
    expect(await entries(world, phone)).toEqual(['revote', 'topics', 'insights', 'open-settings'])
    await phone.click(phone.byId('next-topic'))
    expect(stateOf(phone)).toBe('voting')
    await close()
  })

  test('a phone turned upright keeps its open sheet, though the window answers before the box is measured', async () => {
    const world = createWorld()
    const listeners = new Set<() => void>()
    let window = { short: true, width: 844 }
    const phone = await openSeat(world, {
      path,
      ip: '198.51.100.31',
      profile: 'Ann',
      width: 844,
      screen: {
        read: () => window,
        watch: (listener) => {
          listeners.add(listener)
          return () => void listeners.delete(listener)
        },
      },
    })
    await phone.click(phone.byId('phone-people'))
    expect(found('panel-sheet')).not.toBeNull()
    await act(async () => {
      window = { short: false, width: 390 }
      for (const listener of listeners) listener()
    })
    await world.advance(500)
    expect(phone.byId('room').dataset['layout']).toBe('narrow')
    expect(found('panel-sheet')).not.toBeNull()
    await phone.unmount()
  })

  test('people open as a sheet under the whole room name, and help holds shortcuts and feedback', async () => {
    const { world, phone, close } = await pair(21)
    expect(phone.maybeById('seats')).toBeNull()
    await phone.click(phone.byId('phone-people'))
    expect(anywhere('panel-sheet').textContent).toContain('Test room')
    expect(anywhere('panel-sheet').querySelectorAll('[data-testid=seat]')).toHaveLength(2)
    expect(anywhere('panel-sheet').querySelector('[data-testid=kick]')).not.toBeNull()
    await press(world, 'Escape')
    await phone.click(phone.byId('help'))
    expect(found('help-shortcuts')).not.toBeNull()
    expect(found('help-feedback')).not.toBeNull()
    await close()
  })
})
