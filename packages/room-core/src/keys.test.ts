import { describe, expect, test } from 'bun:test'
import { ABSTAIN, BREAK, type Deck, DECKS, parseDeck } from './decks.ts'
import { cardForKeys, KEY_CHAIN_MS, keyOf } from './keys.ts'

const fibonacci = DECKS.fibonacci
const modified = DECKS['modified-fibonacci']

const named = (deck: Deck, keys: string) => {
  const { card, more } = cardForKeys(deck, keys)
  return { card: card?.label, more }
}

describe('the card the typed keys name', () => {
  test('a digit no longer label starts with names its card at once', () => {
    expect(named(fibonacci, '5')).toEqual({ card: '5', more: false })
  })

  test('a digit a longer label starts with names its card, and more may follow', () => {
    expect(named(fibonacci, '1')).toEqual({ card: '1', more: true })
    expect(named(fibonacci, '13')).toEqual({ card: '13', more: false })
    expect(named(fibonacci, '2')).toEqual({ card: '2', more: true })
    expect(named(fibonacci, '21')).toEqual({ card: '21', more: false })
  })

  test('q is the abstain card and c the break card, in either case', () => {
    expect(cardForKeys(fibonacci, 'q').card).toBe(ABSTAIN)
    expect(cardForKeys(fibonacci, 'Q').card).toBe(ABSTAIN)
    expect(cardForKeys(fibonacci, 'c').card).toBe(BREAK)
    expect(cardForKeys(DECKS['t-shirt'], 'C').card).toBe(BREAK)
  })

  test("keys that are no label and no label's start name nothing", () => {
    for (const keys of ['', '4', '9', '14', 'x', '55', '5q'])
      expect(named(fibonacci, keys)).toEqual({ card: undefined, more: false })
  })

  test('the modified Fibonacci deck types its 100 and its 0', () => {
    expect(named(modified, '1')).toEqual({ card: '1', more: true })
    expect(named(modified, '10')).toEqual({ card: undefined, more: true })
    expect(named(modified, '100')).toEqual({ card: '100', more: false })
    expect(named(modified, '0')).toEqual({ card: '0', more: false })
  })

  test('a deck of letters is not keyed: neither a digit nor a letter names a card', () => {
    for (const keys of ['1', '3', 's', 'm', 'l', 'x'])
      expect(named(DECKS['t-shirt'], keys)).toEqual({ card: undefined, more: false })
  })

  test('a custom label that is no run of digits is not keyed', () => {
    const deck = parseDeck({
      id: 'custom',
      cards: [
        { label: '1.5', value: 1.5 },
        { label: '15', value: 15 },
      ],
    })!
    expect(named(deck, '1')).toEqual({ card: undefined, more: true })
    expect(named(deck, '1.5')).toEqual({ card: undefined, more: false })
  })

  test('a card has the key that types it, or none', () => {
    expect(fibonacci.cards.map(keyOf)).toEqual(['1', '2', '3', '5', '8', '13', '21'])
    expect([ABSTAIN, BREAK].map(keyOf)).toEqual(['Q', 'C'])
    expect(DECKS['t-shirt'].cards.map(keyOf).filter((key) => key !== undefined)).toEqual([])
    expect(keyOf(modified.cards[1]!)).toBeUndefined()
  })

  test('the chain between two digits is 600 ms', () => {
    expect(KEY_CHAIN_MS).toBe(600)
  })
})
