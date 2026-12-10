import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { anywhere, found, phoneBeside, press, sheetShown } = await import('../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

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
    ['people', 'half full', 129],
  ] as const)('a ?panel=%s link opens that segment at %s', async (id, rests, block) => {
    const room = await phoneBeside(block, `?panel=${id}`)
    expect(sheetShown()).toEqual({ rests, segment: id })
    await press(room.world, 'Escape')
    expect(found('panel-sheet') === null).toBe(true)
    await room.close()
  })
})
