import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '../../../test/dom.ts'
import type { Tab } from '../../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { act: flush } = await import('react')
const { press, table } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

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
    await world.advance(500)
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
    expect(entry('Vote a card by its value')).toBeDefined()
    await press(world, 'Escape')
    await close()
  })
})
