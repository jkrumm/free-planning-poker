import { describe, expect, test } from 'bun:test'
import { change, consensusByWeek, votesByDeck } from './model.ts'

describe('statistics model', () => {
  test('a week without rounds is a gap in the consensus rate', () => {
    const points = consensusByWeek([
      { week: '2026-11-16', rounds: 0, consensus: 0 },
      { week: '2026-11-23', rounds: 4, consensus: 1 },
    ])
    expect(points.map((point) => point.value)).toEqual([null, 0.25])
  })

  test('a change with no previous week is not printed', () => {
    expect(change(null)).toBeUndefined()
    expect(change(0.125)).toBe('+13%')
    expect(change(-0.5)).toBe('−50%')
  })

  test("decks and cards follow the room's order, and a deck without votes is left out", () => {
    const decks = votesByDeck([
      { deck: 't-shirt', label: 'M', votes: 3 },
      { deck: 'fibonacci', label: '?', votes: 1 },
      { deck: 'fibonacci', label: '13', votes: 5 },
      { deck: 'fibonacci', label: '2', votes: 2 },
    ])
    expect(decks.map((deck) => deck.deck)).toEqual(['fibonacci', 't-shirt'])
    expect(decks[0]?.cards.map((card) => card.label)).toEqual(['2', '13', '?'])
  })
})
