import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { anywhere, cardOf, found, phoneBeside, sheetShown, stateOf, press } =
  await import('../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

/** One list whatever opened the sheet; the entry decides only the rest it opens at. */
const ALL = 'third half full'

const segment = (id: string) =>
  document.querySelector<HTMLElement>(`[data-testid="sheet-segment"][data-segment="${id}"]`)!

const reveal = async (room: Awaited<ReturnType<typeof phoneBeside>>) => {
  const { phone, ben } = room
  await phone.click(cardOf(phone, '5'))
  await ben.click(cardOf(ben, '8'))
  await phone.click(phone.byId('reveal'))
}

describe('below 700 px one sheet holds the room: people, result, topics, insights', () => {
  test('the reveal opens nothing; the outcome opens the result at a third, half or full', async () => {
    const room = await phoneBeside(101)
    await reveal(room)
    expect(stateOf(room.phone)).toBe('revealed')
    expect(found('panel-sheet') === null).toBe(true)
    await room.phone.click(room.phone.byId('phone-outcome'))
    expect(sheetShown()).toEqual({ rests: ALL, opens: 'third', segment: 'result' })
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
    const room = await phoneBeside(103)
    await reveal(room)
    await room.phone.click(room.phone.byId('phone-outcome'))
    const popup = anywhere('panel-sheet')
    for (const id of ['topics', 'insights', 'people']) {
      await room.phone.click(segment(id))
      expect(sheetShown()).toEqual({ rests: ALL, opens: 'third', segment: id })
      expect(anywhere('panel-sheet') === popup).toBe(true)
    }
    expect(room.phone.byId('phone-dock').closest('[inert], [aria-hidden="true"]') === null).toBe(
      true,
    )
    await room.close()
  })

  test('people open at half, with the dock next step in the footer', async () => {
    const room = await phoneBeside(105)
    await room.phone.click(cardOf(room.phone, '5'))
    await room.ben.click(cardOf(room.ben, '8'))
    await room.phone.click(room.phone.byId('phone-people'))
    expect(sheetShown()).toEqual({ rests: ALL, opens: 'half', segment: 'people' })
    expect(anywhere('panel-sheet').querySelectorAll('[data-testid=seat]')).toHaveLength(2)
    // The dock's own button keeps the suite's id; the sheet's is named for the sheet.
    expect(anywhere('panel-sheet').querySelector('[data-testid=reveal]') === null).toBe(true)
    await room.phone.click(anywhere('sheet-primary').querySelector('button')!)
    expect(stateOf(room.phone)).toBe('revealed')
    await room.close()
  })

  test.each([
    ['a third of the screen holds less than a row', { height: 640 }, 'half full', 'half', 111],
    [
      'the phone lies on its side',
      {
        width: 844,
        screen: { read: () => ({ short: true, width: 844 }), watch: () => () => {} },
      },
      'full',
      'full',
      113,
    ],
  ] as const)('where %s the result opens higher', async (_why, screen, rests, opens, block) => {
    const room = await phoneBeside(block, '', screen)
    await reveal(room)
    await room.phone.click(room.phone.byId('phone-outcome'))
    expect(sheetShown()).toEqual({ rests, opens, segment: 'result' })
    await room.close()
  })

  test('a room not measured yet counts as tall', async () => {
    const room = await phoneBeside(115, '', { height: 0 })
    await reveal(room)
    await room.phone.click(room.phone.byId('phone-outcome'))
    expect(sheetShown()).toEqual({ rests: ALL, opens: 'third', segment: 'result' })
    await room.close()
  })

  test('the next round from the sheet closes the result', async () => {
    const room = await phoneBeside(109)
    await reveal(room)
    await room.phone.click(room.phone.byId('phone-outcome'))
    await room.phone.click(anywhere('sheet-primary').querySelector('button')!)
    expect(stateOf(room.phone)).toBe('voting')
    expect(found('panel-sheet') === null).toBe(true)
    await room.close()
  })
})

describe('what opens and closes the phone’s Room sheet', () => {
  test('Escape closes it and focus returns to the control that opened it', async () => {
    const room = await phoneBeside(121)
    const opener = room.phone.byId('phone-people')
    opener.focus()
    await room.phone.click(opener)
    expect(found('panel-sheet') === null).toBe(false)
    await press(room.world, 'Escape')
    expect(found('panel-sheet') === null).toBe(true)
    expect(document.activeElement === opener).toBe(true)
    await room.close()
  })

  test('the gear opens the settings sheet, and the dock menu opens the sheet only through its segments', async () => {
    const room = await phoneBeside(123)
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
    ['topics', 'full', 125],
    ['insights', 'full', 127],
    ['people', 'half', 129],
  ] as const)('a ?panel=%s link opens that segment at %s', async (id, opens, block) => {
    const room = await phoneBeside(block, `?panel=${id}`)
    expect(sheetShown()).toEqual({ rests: ALL, opens, segment: id })
    await press(room.world, 'Escape')
    expect(found('panel-sheet') === null).toBe(true)
    await room.close()
  })
})
