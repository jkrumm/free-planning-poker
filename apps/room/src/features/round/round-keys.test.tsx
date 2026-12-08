import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '../../../test/dom.ts'
import type { Tab } from '../../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { found, press, table, cardOf, pressed, stateOf, inSettings } =
  await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

describe('the round bar and the keys (docs/v9/UX.md, Flows, A round; Accessibility)', () => {
  test('digits vote by position in the deck, 0 the tenth, never from a text field; Enter reveals, but not from a control', async () => {
    const { world, seats, close } = await table(['Ann'], 3)
    const [ann] = seats as [Tab]
    await press(world, '3')
    expect(pressed(ann)).toEqual(['3'])
    await press(world, 'x')
    expect(pressed(ann)).toEqual([])

    await inSettings(world, ann, () => ann.choose(found('setting-deck')!, 't-shirt'))
    expect(found('settings-sheet')).toBeNull()
    await press(world, '3')
    expect(pressed(ann)).toEqual(['M'])
    await press(world, '9')
    expect(pressed(ann)).toEqual(['M'])
    await press(world, 'x')

    await inSettings(world, ann, () => ann.choose(found('setting-deck')!, 'modified-fibonacci'))
    await press(world, '0')
    expect(pressed(ann)).toEqual(['40'])
    const field = ann.byId('rename-input') as HTMLInputElement
    field.focus()
    await press(world, '3')
    await press(world, 'Enter')
    expect(pressed(ann)).toEqual(['40'])
    expect(stateOf(ann)).toBe('voting')

    // A switch keeps only Space for itself: Enter on it must still not reveal.
    await inSettings(world, ann, async () => {
      found('auto-reveal')!.focus()
      await press(world, 'Enter')
    })
    expect(stateOf(ann)).toBe('voting')
    cardOf(ann, '40').focus()
    await press(world, 'Enter')
    expect(stateOf(ann)).toBe('voting')
    ;(document.activeElement as HTMLElement).blur()
    await press(world, 'Enter')
    expect(stateOf(ann)).toBe('revealed')
    await press(world, 'n')
    expect(stateOf(ann)).toBe('voting')
    await close()
  })
})
