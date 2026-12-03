import { describe, expect, test } from 'bun:test'
import { DECKS, parseDeck } from '@fpp/room-core/types'
import { deckText, parseCustomDeck } from './custom-deck.ts'

const cards = (text: string) => {
  const parsed = parseCustomDeck(text)
  return parsed.ok ? parsed.deck.cards.map((card) => [card.label, card.value]) : parsed.problem
}

describe('a typed deck', () => {
  test('reads numbers, ½ and named cards, in any order, and drops the cards every deck offers', () => {
    expect(cards('8, 1;2  4, ?, ☕')).toEqual([
      ['1', 1],
      ['2', 2],
      ['4', 4],
      ['8', 8],
    ])
    expect(cards('L=5 S=2 ½ 0.75')).toEqual([
      ['½', 0.5],
      ['0.75', 0.75],
      ['S', 2],
      ['L', 5],
    ])
  })

  test('says what is wrong', () => {
    expect(cards(' ? ')).toEqual({ reason: 'empty' })
    expect(cards('1 two')).toEqual({ reason: 'entry', entry: 'two' })
    expect(cards('1 muchtoolong=3')).toEqual({ reason: 'entry', entry: 'muchtoolong=3' })
    expect(cards('1 =3')).toEqual({ reason: 'entry', entry: '=3' })
    expect(cards('?=3')).toEqual({ reason: 'entry', entry: '?=3' })
    expect(cards('1 2 1')).toEqual({ reason: 'duplicate', entry: '1' })
    expect(cards('S=2 M=2')).toEqual({ reason: 'duplicate', entry: 'M=2' })
    expect(cards(Array.from({ length: 21 }, (_, i) => String(i)).join(' '))).toEqual({
      reason: 'tooMany',
    })
  })

  test('every built-in deck written out reads back as the same cards', () => {
    for (const deck of Object.values(DECKS)) {
      const parsed = parseCustomDeck(deckText(deck))
      expect(parsed.ok && parsed.deck.cards).toEqual(deck.cards)
    }
    const named = parseDeck({ id: 'custom', cards: [{ label: 'S', value: 2 }] })!
    expect(deckText(named)).toBe('S=2')
  })
})
