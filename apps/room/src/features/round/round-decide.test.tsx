import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import type { Tab } from '../../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { anywhere, table, cardOf, phoneBeside } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

/** Every choice of a card to decide on: the buttons under the felt and, in the open menu, the rest of the deck. */
const choices = (seat: Tab) => [
  ...seat.allById('decide-card'),
  // The open menu renders outside every seat's container.
  ...[...document.querySelectorAll<HTMLElement>('[data-testid="decide-card"]')].filter(
    (choice) => choice.closest('[data-width]') === null,
  ),
]

/** How many buttons of this seat's page read these words. */
const buttons = (seat: Tab, words: string) =>
  [...seat.byId('round').closest('[data-width]')!.querySelectorAll('button')].filter(
    (button) => button.textContent?.trim() === words,
  ).length

describe('the round says each thing once (docs/v9/UX.md, Flows, A round)', () => {
  test('after a split reveal every card of the deck can be the final value, a card nobody suggested included', async () => {
    const { seats, close } = await table(['Ann', 'Ben'], 31)
    const [ann, ben] = seats as [Tab, Tab]
    const deck = ann
      .allById('card')
      .map((card) => card.dataset['card']!)
      .filter((label) => !['?', '☕'].includes(label))
    await ann.click(cardOf(ann, '3'))
    await ben.click(cardOf(ben, '8'))
    await ann.click(ann.byId('centre-reveal'))
    const suggested = choices(ann).map((choice) => choice.dataset['card'])
    expect(suggested).not.toContain('21')

    await ann.click(ann.byId('decide-other'))
    expect(
      choices(ann)
        .map((choice) => choice.dataset['card'])
        .toSorted((a, b) => Number(a) - Number(b)),
    ).toEqual(deck.toSorted((a, b) => Number(a) - Number(b)))
    await ann.click(choices(ann).find((choice) => choice.dataset['card'] === '21')!)
    expect(ben.byId('final-value-result').dataset['card']).toBe('21')
    await close()
  })

  test('one Reveal while voting; after it one Vote again, one Next topic and no tally outside the result card', async () => {
    const pair = await table(['Ann', 'Ben'], 33)
    const [first, second] = pair.seats as [Tab, Tab]
    await first.click(cardOf(first, '3'))
    await second.click(cardOf(second, '8'))
    expect(buttons(first, 'Reveal cards')).toBe(1)
    await first.click(first.byId('centre-reveal'))
    expect(buttons(first, 'Vote again')).toBe(1)
    expect(buttons(first, 'Next topic')).toBe(1)
    expect(first.maybeById('result-card')).toBeNull()
    expect(first.maybeById('final-value')).toBeNull()
    await pair.close()
  })

  test('after a second vote the result names the round before, on a laptop and in the sheet of a phone, and nothing does while people vote', async () => {
    const { phone, ben, close } = await phoneBeside(36)
    const play = async (own: string, other: string) => {
      await phone.click(cardOf(phone, own))
      await ben.click(cardOf(ben, other))
      expect(document.body.textContent).not.toContain('Round before')
      await phone.click(phone.byId('reveal'))
    }
    await play('3', '13')
    expect(document.body.textContent).not.toContain('Round before')
    await ben.click(ben.byId('revote'))
    await play('5', '5')
    expect(ben.byId('table-result').textContent).toContain('Round before: 3 to 13')
    await phone.click(phone.byId('phone-outcome'))
    expect(anywhere('result-summary').textContent).toContain('Round before: 3 to 13')
    await ben.click(ben.byId('next-topic'))
    await play('5', '8')
    expect(document.body.textContent).not.toContain('Round before')
    await close()
  })

  test('a phone has one Reveal while voting too, the one under the thumb: its felt leaves the step to the dock', async () => {
    const { phone, close } = await phoneBeside(34)
    await phone.click(cardOf(phone, '3'))
    expect(buttons(phone, 'Reveal cards')).toBe(1)
    expect(phone.byId('reveal')).toBeDefined()
    expect(phone.maybeById('centre-reset')).toBeNull()
    await close()
  })
})
