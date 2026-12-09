import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '../../test/dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../test/harness.tsx')
const { anywhere, cardOf, found, press, stateOf } = await import('../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

const path = `/room/${ADDRESS}`

/** A phone beside a laptop: the phone is the seat the test reads. */
const pair = async (block: number, query = '') => {
  const world = createWorld()
  const phone = await openSeat(world, {
    path: `${path}${query}`,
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

/** The points the open sheet was given, and the segment that is selected in it. */
const sheet = () => ({
  rests: found('panel-sheet')?.dataset['rests'],
  segment: document.querySelector<HTMLElement>(
    '[data-testid="sheet-segment"][aria-selected="true"]',
  )?.dataset['segment'],
})

const segment = (id: string) =>
  document.querySelector<HTMLElement>(`[data-testid="sheet-segment"][data-segment="${id}"]`)!

const reveal = async (pairOf: Awaited<ReturnType<typeof pair>>) => {
  const { phone, ben } = pairOf
  await phone.click(cardOf(phone, '5'))
  await ben.click(cardOf(ben, '8'))
  await phone.click(phone.byId('reveal'))
}

describe('below 700 px one sheet holds the room: people, result, topics, insights', () => {
  test('the reveal opens nothing; the outcome opens the result at a third, half or full', async () => {
    const room = await pair(101)
    await reveal(room)
    expect(stateOf(room.phone)).toBe('revealed')
    expect(found('panel-sheet') === null).toBe(true)
    await room.phone.click(room.phone.byId('phone-outcome'))
    expect(sheet()).toEqual({ rests: 'third half full', segment: 'result' })
    expect(anywhere('result').textContent).toContain('5')
    expect(anywhere('panel-sheet').textContent).toContain('Test room')
    expect(
      [...document.querySelectorAll<HTMLElement>('[data-testid="sheet-segment"]')].map(
        (tab) => tab.dataset['segment'],
      ),
    ).toEqual(['people', 'result', 'topics', 'insights'])
    await room.close()
  })

  test('switching segment keeps the sheet, its rests and the page behind it live', async () => {
    const room = await pair(103)
    await reveal(room)
    await room.phone.click(room.phone.byId('phone-outcome'))
    const popup = anywhere('panel-sheet')
    for (const id of ['topics', 'insights', 'people']) {
      await room.phone.click(segment(id))
      expect(sheet()).toEqual({ rests: 'third half full', segment: id })
      expect(anywhere('panel-sheet') === popup).toBe(true)
    }
    expect(room.phone.byId('phone-dock').closest('[inert], [aria-hidden="true"]')).toBeNull()
    await room.close()
  })

  test('people open at half, with the dock next step in the footer', async () => {
    const room = await pair(105)
    await room.phone.click(cardOf(room.phone, '5'))
    await room.phone.click(room.phone.byId('phone-people'))
    expect(sheet()).toEqual({ rests: 'half full', segment: 'people' })
    expect(anywhere('panel-sheet').querySelectorAll('[data-testid=seat]')).toHaveLength(2)
    // The dock's own button keeps the suite's id; the sheet's is named for the sheet.
    expect(anywhere('panel-sheet').querySelector('[data-testid=reveal]') === null).toBe(true)
    await room.phone.click(anywhere('sheet-primary').querySelector('button')!)
    expect(stateOf(room.phone)).toBe('revealed')
    await room.close()
  })

  test('Escape closes it and focus returns to the control that opened it', async () => {
    const room = await pair(107)
    const opener = room.phone.byId('phone-people')
    opener.focus()
    await room.phone.click(opener)
    expect(found('panel-sheet') === null).toBe(false)
    await press(room.world, 'Escape')
    expect(found('panel-sheet') === null).toBe(true)
    expect(document.activeElement === opener).toBe(true)
    await room.close()
  })

  test('the next round from the sheet closes the result', async () => {
    const room = await pair(109)
    await reveal(room)
    await room.phone.click(room.phone.byId('phone-outcome'))
    await room.phone.click(anywhere('sheet-primary').querySelector('button')!)
    expect(stateOf(room.phone)).toBe('voting')
    expect(found('panel-sheet') === null).toBe(true)
    await room.close()
  })

  test('the gear opens the settings sheet, and the dock menu opens no panel', async () => {
    const room = await pair(111)
    await room.phone.click(room.phone.byId('phone-more'))
    expect(document.querySelector('[role=menu] [data-testid=open-panel]') === null).toBe(true)
    await press(room.world, 'Escape')
    await room.phone.click(room.phone.byId('phone-people'))
    await room.phone.click(anywhere('panel-sheet').querySelector('[data-testid=open-settings]')!)
    expect(found('settings-sheet') === null).toBe(false)
    expect(found('panel-sheet') === null).toBe(true)
    await room.close()
  })

  test.each([
    ['topics', 'full', 113],
    ['insights', 'full', 115],
    ['people', 'half full', 117],
  ] as const)('a ?panel=%s link opens that segment at %s', async (id, rests, block) => {
    const room = await pair(block, `?panel=${id}`)
    expect(sheet()).toEqual({ rests, segment: id })
    await press(room.world, 'Escape')
    expect(found('panel-sheet') === null).toBe(true)
    await room.close()
  })
})
