import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act } from 'react'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../test/harness.tsx')
const { anywhere, cardOf, found, press, sheetShown, stateOf } =
  await import('../../test/helpers.ts')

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
  const ids = [...document.querySelectorAll<HTMLElement>('[role=menuitem]')].map(
    (item) => item.dataset['testid'],
  )
  await press(world, 'Escape')
  return ids
}

/** The Room sheet's four segments as the dock's menu offers them, one entry each. */
const SEGMENTS = ['phone-segment', 'phone-segment', 'phone-segment', 'phone-segment']

describe('the menu of another person\u2019s seat', () => {
  test('is one row of emoji that name the person, and Remove as its own item', async () => {
    const { world, phone, close } = await pair(51)
    const plate = phone.byId('table').querySelector('li[data-seat] [aria-haspopup="menu"]')!
    await phone.click(plate)
    const items = [...document.querySelectorAll<HTMLElement>('[role=menuitem]')]
    const reactions = items.slice(0, -1)
    expect(reactions.length).toBeGreaterThan(0)
    for (const item of reactions) {
      // The visible content is the emoji alone; the words stay as the accessible name.
      expect(item.textContent?.trim()).toMatch(/^[^\p{L}]+$/u)
      expect(item.getAttribute('aria-label')).toContain('Ben')
    }
    expect(items.at(-1)?.textContent).toBe('Remove Ben')
    await press(world, 'Escape')
    await close()
  })
})

describe('below 700 px the room is a bar, a strip, the table and a dock', () => {
  test('the dock menu opens the Room sheet at People, Result, Topics and Insights', async () => {
    const { world, phone, close } = await pair(41)
    await phone.click(phone.byId('phone-more'))
    const offered = [...document.querySelectorAll<HTMLElement>('[role=menuitem]')]
      .filter((item) => item.dataset['testid'] === 'phone-segment')
      .map((item) => item.dataset['segment'])
    expect(offered).toEqual(['people', 'result', 'topics', 'insights'])
    await press(world, 'Escape')
    for (const segment of offered) {
      await phone.click(phone.byId('phone-more'))
      const item = [...document.querySelectorAll<HTMLElement>('[role=menuitem]')].find(
        (entry) => entry.dataset['segment'] === segment,
      )!
      await phone.click(item)
      expect(sheetShown().segment).toBe(segment)
      await press(world, 'Escape')
      expect(found('panel-sheet')).toBeNull()
    }
    await close()
  })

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
    const reveal = phone.byId('reveal')
    await phone.click(reveal)
    expect(stateOf(phone)).toBe('revealed')
    expect(phone.maybeById('reveal')).toBeNull()
    // A button of its own, readable from its first frame: no fade of the reveal's goes on under its words.
    expect(phone.byId('next-topic')).not.toBe(reveal)
    expect(phone.maybeById('vote-meter')).toBeNull()
    await phone.click(phone.byId('phone-outcome'))
    expect(anywhere('result').textContent).toContain('5')
    await close()
  })

  test('after the reveal a Results button under Decide opens the Room sheet at Result', async () => {
    const { world, phone, ben, close } = await pair(61)
    await phone.click(cardOf(phone, '5'))
    await ben.click(cardOf(ben, '8'))
    expect(phone.maybeById('show-results')).toBeNull()
    await phone.click(phone.byId('reveal'))
    const results = phone.byId('show-results')
    expect(results.textContent).toBe('Results')
    expect(
      phone.byId('decide').compareDocumentPosition(results) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    expect(found('panel-sheet')).toBeNull()
    await phone.click(results)
    expect(sheetShown().segment).toBe('result')
    await press(world, 'Escape')
    // One card for both: the room has decided, nothing is left to decide on, and the button stays.
    await phone.click(phone.byId('next-topic'))
    await phone.click(cardOf(phone, '5'))
    await ben.click(cardOf(ben, '5'))
    await phone.click(phone.byId('reveal'))
    expect(phone.maybeById('decide')).toBeNull()
    expect(phone.maybeById('show-results')).not.toBeNull()
    await close()
  })

  test('the dock menu holds the rest of the round, the Room sheet\u2019s segments and the settings', async () => {
    const { world, phone, ben, close } = await pair(11)
    expect(await entries(world, phone)).toEqual(['phone-reset', ...SEGMENTS, 'open-settings'])
    await phone.click(cardOf(phone, '5'))
    expect(await entries(world, phone)).toContain('clear-vote')
    // Two cards apart: a consensus would decide the round, and a decided round is not voted again.
    await ben.click(cardOf(ben, '8'))
    await phone.click(phone.byId('reveal'))
    expect(await entries(world, phone)).toEqual(['revote', ...SEGMENTS, 'open-settings'])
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

  test('a phone turned wide measures the stage it now draws', async () => {
    const world = createWorld()
    const listeners = new Set<() => void>()
    let windowWidth = 390
    let stage = 1000
    const measure = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'getBoundingClientRect')!
      .value as (this: HTMLElement) => DOMRect
    HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
      return this.tagName === 'MAIN' ? new DOMRect(0, 0, stage, 700) : measure.call(this)
    }
    try {
      const seat = await openSeat(world, {
        path,
        ip: '198.51.100.90',
        profile: 'Ann',
        screen: {
          read: () => ({ short: false, width: windowWidth }),
          watch: (listener) => {
            listeners.add(listener)
            return () => void listeners.delete(listener)
          },
        },
      })
      // A stage too narrow for the round's column beside the table: the notices keep the page's margin.
      stage = 500
      await act(async () => {
        windowWidth = 1280
        for (const listener of listeners) listener()
      })
      await world.advance(500)
      expect(seat.byId('notices').getAttribute('style')).toContain('--notice-end: 16px')
      await seat.unmount()
    } finally {
      HTMLElement.prototype.getBoundingClientRect = measure
    }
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
