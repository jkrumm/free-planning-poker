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
  test('a key votes the card of its value, never from a text field; Enter reveals, but not from a control', async () => {
    const { world, seats, close } = await table(['Ann'], 3)
    const [ann] = seats as [Tab]
    await press(world, '5')
    expect(pressed(ann)).toEqual(['5'])
    await press(world, '9')
    expect(pressed(ann)).toEqual(['5'])
    await press(world, 'q')
    expect(pressed(ann)).toEqual(['?'])
    await press(world, 'c')
    expect(pressed(ann)).toEqual(['☕'])
    await press(world, 'x')
    expect(pressed(ann)).toEqual([])

    await press(world, '8')
    const field = ann.byId('rename-input') as HTMLInputElement
    field.focus()
    for (const key of ['5', 'q', 'c', 'Enter']) await press(world, key)
    expect(pressed(ann)).toEqual(['8'])
    expect(stateOf(ann)).toBe('voting')

    // A switch keeps only Space for itself: Enter on it must still not reveal.
    await inSettings(world, ann, async () => {
      found('auto-reveal')!.focus()
      await press(world, 'Enter')
    })
    expect(stateOf(ann)).toBe('voting')
    cardOf(ann, '8').focus()
    await press(world, 'Enter')
    expect(stateOf(ann)).toBe('voting')
    ;(document.activeElement as HTMLElement).blur()
    await press(world, 'Enter')
    expect(stateOf(ann)).toBe('revealed')
    await press(world, 'n')
    expect(stateOf(ann)).toBe('voting')
    await close()
  })

  test('a second digit within 600 ms completes the value; a lone digit votes once 600 ms pass', async () => {
    const { world, seats, close } = await table(['Ann'], 6)
    const [ann] = seats as [Tab]
    // The 1 waits for a 3: nothing is voted meanwhile.
    await press(world, '1', 500)
    expect(pressed(ann)).toEqual([])
    await press(world, '3')
    expect(pressed(ann)).toEqual(['13'])

    await press(world, '1', 500)
    expect(pressed(ann)).toEqual(['13'])
    await world.advance(200)
    expect(pressed(ann)).toEqual(['1'])
    await press(world, '3')
    expect(pressed(ann)).toEqual(['3'])

    // A digit that completes nothing starts over, and another vote drops the digits that wait.
    await press(world, '1', 100)
    await press(world, '5', 1_000)
    expect(pressed(ann)).toEqual(['5'])
    await press(world, '1', 100)
    await press(world, 'q', 1_000)
    expect(pressed(ann)).toEqual(['?'])
    await press(world, '2', 100)
    await ann.click(cardOf(ann, '8'))
    await world.advance(1_000)
    expect(pressed(ann)).toEqual(['8'])

    // The digits typed in one round never vote in the next.
    await press(world, '1', 100)
    await press(world, 'r', 1_000)
    expect(pressed(ann)).toEqual([])
    expect(ann.maybeById('notice')).toBeNull()
    await close()
  })

  test("a spectator's keys vote nothing", async () => {
    const { world, seats, close } = await table(['Ann'], 7)
    const [ann] = seats as [Tab]
    await ann.click(ann.byId('role-toggle'))
    for (const key of ['5', '1', 'q', 'c']) await press(world, key, 1_000)
    expect(ann.maybeById('notice')).toBeNull()
    await ann.click(ann.byId('role-toggle'))
    expect(pressed(ann)).toEqual([])
    await close()
  })

  test('R resets the round while voting and starts a vote again after the reveal', async () => {
    const { world, seats, close } = await table(['Ann'], 8)
    const [ann] = seats as [Tab]
    await press(world, 'q')
    await press(world, 'r')
    expect(pressed(ann)).toEqual([])
    expect(stateOf(ann)).toBe('voting')
    // An abstention decides nothing, so the topic is open for another vote.
    await press(world, 'q')
    await press(world, 'Enter')
    expect(stateOf(ann)).toBe('revealed')
    await press(world, 'r')
    expect(stateOf(ann)).toBe('voting')
    expect(pressed(ann)).toEqual([])
    // A unanimous estimate decides the topic: there is nothing to reset.
    await press(world, '5')
    await press(world, 'Enter')
    await press(world, 'r')
    expect(stateOf(ann)).toBe('revealed')
    expect(ann.maybeById('notice')).toBeNull()
    await close()
  })

  test('Escape cancels the countdown, but not where the settings or the palette take it', async () => {
    const { world, seats, close } = await table(['Ann'], 9)
    const [ann] = seats as [Tab]
    await inSettings(world, ann, async () => {
      await ann.click(found('auto-reveal')!)
      await ann.choose(found('setting-countdown')!, '10')
    })
    await press(world, '5')
    expect(ann.maybeById('countdown') === null).toBe(false)

    await ann.click(ann.byId('open-settings'))
    await press(world, 'Escape', 100)
    expect(found('settings-sheet')).toBeNull()
    expect(ann.maybeById('countdown') === null).toBe(false)

    await ann.click(ann.byId('room-menu'))
    await ann.click(found('open-palette')!)
    await press(world, 'Escape', 100)
    expect(ann.maybeById('countdown') === null).toBe(false)

    ;(document.activeElement as HTMLElement | null)?.blur()
    await press(world, 'Escape')
    expect(ann.maybeById('countdown')).toBeNull()
    expect(stateOf(ann)).toBe('voting')
    await close()
  })
})
