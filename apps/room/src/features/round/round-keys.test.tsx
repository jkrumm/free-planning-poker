import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import { act as flush } from 'react'
import type { Tab } from '../../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { found, press, table, cardOf, pressed, stateOf, inSettings, railPanel } =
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

  test('every single key rests while a question is open', async () => {
    const { world, seats, close } = await table(['Ann', 'Ben'], 40)
    const [ann] = seats as [Tab]
    await press(world, '8')
    await ann.click(ann.byId('kick'))
    expect(found('kick-dialog')!.closest('[role="alertdialog"]')).not.toBeNull()
    for (const key of ['5', 'q', 'c', 'x', 'w', 'p', 't', 'i', 's', '\\']) await press(world, key)
    expect(pressed(ann)).toEqual(['8'])
    expect(found('settings')).toBeNull()
    expect(railPanel(ann).dataset['panel']).toBe('people')
    expect(ann.byId('kick')).toBeDefined()
    await press(world, 'Escape')
    await press(world, 'x')
    expect(pressed(ann)).toEqual([])
    await close()
  })

  test('a question left open rests the keys with the focus on the page', async () => {
    const { world, seats, close } = await table(['Ann', 'Ben'], 41)
    const [ann] = seats as [Tab]
    await press(world, '8')
    await ann.click(ann.byId('kick'))
    // A click beside the question moves the focus to the page and leaves the question open.
    await flush(async () => (document.activeElement as HTMLElement).blur())
    expect(document.activeElement).toBe(document.body)
    expect(found('kick-dialog')).not.toBeNull()
    for (const key of ['r', 'x', '5']) await press(world, key, 1_000)
    expect(pressed(ann)).toEqual(['8'])
    await close()
  })

  test('Enter reveals nothing behind a question left open, and reveals without one', async () => {
    const { world, seats, close } = await table(['Ann', 'Ben'], 42)
    const [ann] = seats as [Tab]
    // Both seats of the document take the digit: every active player has voted.
    await press(world, '8')
    await ann.click(ann.byId('kick'))
    await flush(async () => (document.activeElement as HTMLElement).blur())
    expect(document.activeElement).toBe(document.body)
    expect(found('kick-dialog')).not.toBeNull()
    await press(world, 'Enter', 1_000)
    expect(stateOf(ann)).toBe('voting')
    await press(world, 'Escape')
    expect(found('kick-dialog')).toBeNull()
    // The closed question gives its opener the focus back, and Enter on a control reveals nothing.
    await flush(async () => (document.activeElement as HTMLElement).blur())
    await press(world, 'Enter', 1_000)
    expect(stateOf(ann)).toBe('revealed')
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
})

const badges = (seat: Tab) => seat.allById('key-hint').map((badge) => badge.textContent)

const point = () =>
  flush(async () => {
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }))
  })

describe('the key badges of the hand', () => {
  test('stand on every card with a key only while the keyboard is in use', async () => {
    const { world, seats, close } = await table(['Ann'], 71)
    const [ann] = seats as [Tab]
    const keyed = ann.allById('card').map((card) => card.dataset['card']!)
    expect(badges(ann)).toEqual([])

    // A modifier alone is not the keyboard in use.
    for (const modifier of ['Shift', 'Control', 'Alt', 'Meta']) await press(world, modifier)
    expect(badges(ann)).toEqual([])

    for (const key of ['Tab', 'ArrowRight', 'x']) {
      await press(world, key)
      expect(badges(ann)).toHaveLength(keyed.length)
      await point()
      expect(badges(ann)).toEqual([])
    }

    await press(world, 'Tab')
    expect(badges(ann)).toEqual(
      keyed.map((label) => (label === '?' ? 'Q' : label === '☕' ? 'C' : label)),
    )
    await close()
  })

  test('the shortcut list names the keys of the round', async () => {
    const { world, close } = await table(['Ann'], 72)
    await flush(async () => {
      const target = document.activeElement ?? document.body
      for (const type of ['keydown', 'keyup'])
        target.dispatchEvent(
          new KeyboardEvent(type, { key: 'k', code: 'KeyK', ctrlKey: true, bubbles: true }),
        )
    })
    // The palette's view is a chunk of its own: run alone, this file has not loaded it yet.
    for (let turn = 0; turn < 200 && document.querySelector('[role="option"]') === null; turn += 1)
      await world.advance(50)
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!
    const entry = (label: string) =>
      [...dialog.querySelectorAll('[role="option"]')].find((row) =>
        row.textContent?.startsWith(label),
      )?.textContent
    for (const [label, chord] of [
      ['Cancel the reveal', 'Esc'],
      ['Abstain', 'Q'],
      ['Break', 'C'],
      ['Reset the round', 'R'],
      ['Next topic', 'N'],
    ] as const)
      expect(entry(label)).toBe(`${label}${chord}`)
    expect(entry('Type value to vote')).toBeDefined()
    await press(world, 'Escape')
    await close()
  })
})

describe('the hand by keyboard', () => {
  test('is one tab stop on the own card, and the arrows, Home and End move in it', async () => {
    const { world, seats, close } = await table(['Ann'], 73)
    const [ann] = seats as [Tab]
    const cards = () => ann.allById('card') as HTMLElement[]
    const stops = () =>
      cards().flatMap((card) => (card.tabIndex === 0 ? [card.dataset['card']] : []))
    const first = cards()[0]!
    const last = cards().at(-1)!
    expect(stops()).toEqual([first.dataset['card']])
    await press(world, '5')
    expect(stops()).toEqual(['5'])

    const at = () => (document.activeElement as HTMLElement).dataset['card']
    await flush(async () => cardOf(ann, '5').focus())
    await press(world, 'ArrowRight')
    expect(at()).toBe('8')
    expect(stops()).toEqual(['8'])
    await press(world, 'ArrowUp')
    expect(at()).toBe('5')
    await press(world, 'End')
    expect(at()).toBe(last.dataset['card'])
    await press(world, 'ArrowDown')
    expect(at()).toBe(first.dataset['card'])
    await press(world, 'ArrowLeft')
    expect(at()).toBe(last.dataset['card'])
    await press(world, 'Home')
    expect(at()).toBe(first.dataset['card'])
    // Moving votes nothing, and leaving the hand gives its stop back to the own card.
    expect(pressed(ann)).toEqual(['5'])
    await flush(async () => (document.activeElement as HTMLElement).blur())
    expect(stops()).toEqual(['5'])
    await close()
  })
})

describe('the reactions by keyboard', () => {
  test('are one tab stop, moved along by the arrows', async () => {
    const { world, seats, close } = await table(['Ann'], 75)
    const [ann] = seats as [Tab]
    const reactions = () =>
      [...ann.byId('stage').querySelectorAll<HTMLElement>('[data-roving-item]')].filter(
        (item) => item.dataset['testid'] !== 'card',
      )
    const stops = () => reactions().map((item) => item.tabIndex)
    expect(stops()).toEqual([0, -1, -1, -1, -1])
    await flush(async () => reactions()[0]!.focus())
    await press(world, 'ArrowRight')
    expect(document.activeElement).toBe(reactions()[1]!)
    expect(stops()).toEqual([-1, 0, -1, -1, -1])
    await close()
  })
})

describe('the plates by keyboard', () => {
  test('the other seats are one tab stop, and the arrows, Home and End move between them', async () => {
    const { world, seats, close } = await table(['Ann', 'Bob', 'Cleo', 'Dan'], 76)
    const [ann] = seats as unknown as [Tab]
    const plates = () => [
      ...ann.byId('stage').querySelectorAll<HTMLElement>('[data-seat] [data-roving-item]'),
    ]
    const names = () => plates().map((plate) => plate.getAttribute('aria-label'))
    const stops = () => plates().map((plate) => plate.tabIndex)
    const at = () => document.activeElement?.getAttribute('aria-label')
    expect(names()).toEqual(['Bob', 'Cleo', 'Dan'])
    expect(stops()).toEqual([0, -1, -1])

    await flush(async () => plates()[0]!.focus())
    await press(world, 'ArrowRight')
    expect(at()).toBe('Cleo')
    expect(stops()).toEqual([-1, 0, -1])
    await press(world, 'ArrowDown')
    expect(at()).toBe('Dan')
    await press(world, 'ArrowDown')
    expect(at()).toBe('Bob')
    await press(world, 'ArrowUp')
    expect(at()).toBe('Dan')
    await press(world, 'Home')
    expect(at()).toBe('Bob')
    await press(world, 'End')
    expect(at()).toBe('Dan')
    // Moving opens no menu.
    expect(document.querySelector('[role="menu"]')).toBeNull()
    await close()
  })
})

describe('the single keys, switched off (WCAG 2.1.4)', () => {
  test('R, N, the letters and the digits do nothing; Enter still reveals', async () => {
    const { world, seats, close } = await table(['Ann'], 74)
    const [ann] = seats as [Tab]
    await press(world, '5')
    await inSettings(world, ann, async () => {
      await ann.click(found('pref-shortcuts')!)
    })
    ;(document.activeElement as HTMLElement).blur()
    for (const key of ['r', '8', 'q', 'c', 'x', 'e']) await press(world, key, 1_000)
    expect(pressed(ann)).toEqual(['5'])
    expect(badges(ann)).toEqual([])
    // basalt-ui's own key for the list of keys is off too.
    await press(world, '?')
    await world.advance(500)
    expect(document.querySelector('[data-slot="shortcut-overlay"]')).toBeNull()
    await press(world, 'Enter')
    expect(stateOf(ann)).toBe('revealed')
    await press(world, 'n')
    await press(world, 'r')
    expect(stateOf(ann)).toBe('revealed')
    await close()
  })
})
