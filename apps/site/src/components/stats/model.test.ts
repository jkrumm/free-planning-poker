import { describe, expect, test } from 'bun:test'
import seed from '../../data/stats.seed.json'
import { change, consensusByWeek, showsChange, topFigures, votesByDeck } from './model.ts'

describe('statistics model', () => {
  test('a week without rounds is a gap in the consensus rate, and the line starts at the first round', () => {
    const points = consensusByWeek([
      { week: '2026-11-09', rounds: 0, consensus: 0 },
      { week: '2026-11-16', rounds: 4, consensus: 1 },
      { week: '2026-11-23', rounds: 0, consensus: 0 },
    ])
    expect(points.map((point) => point.value)).toEqual([0.25, null])
  })

  test('the top row is votes, new users, rounds, then the tables open', () => {
    expect(topFigures).toEqual(['votes', 'estimatorsNew', 'rounds', 'tablesOpen'])
  })

  test('a change with no previous week is not printed', () => {
    expect(change(null)).toBeUndefined()
    expect(change(0.125)).toBe('+13%')
    expect(change(-0.5)).toBe('−50%')
  })

  test('a played deck lists every card in its order, with 0 votes where the answer has none', () => {
    const [deck] = votesByDeck([
      { deck: 't-shirt', label: 'XL', votes: 2 },
      { deck: 't-shirt', label: 'S', votes: 4 },
    ])
    expect(deck?.cards).toEqual([
      { label: 'XS', votes: 0 },
      { label: 'S', votes: 4 },
      { label: 'M', votes: 0 },
      { label: 'L', votes: 0 },
      { label: 'XL', votes: 2 },
      { label: 'XXL', votes: 0 },
    ])
  })

  // The seed was read on Thursday 2026-12-03: its first round is in the week of 2026-11-16.
  test('week over week shows with three working days and rounds two weeks back', () => {
    expect(seed.weekOverWeek.workingDays).toBe(4)
    expect(showsChange(seed.weeks, seed.weekOverWeek.workingDays)).toBe(true)
  })

  test('week over week is hidden on a Monday', () => {
    expect(showsChange(seed.weeks, 1)).toBe(false)
  })

  test('week over week is hidden without history', () => {
    const empty = seed.weeks.map((week) => ({ ...week, rounds: 0 }))
    expect(showsChange(empty, 4)).toBe(false)
    expect(showsChange([], 4)).toBe(false)
  })

  test('week over week is hidden when the first round was last week', () => {
    const weeks = [
      { week: '2026-11-16', rounds: 0, consensus: 0 },
      { week: '2026-11-23', rounds: 5, consensus: 4 },
      { week: '2026-11-30', rounds: 1, consensus: 0 },
    ]
    expect(showsChange(weeks, 5)).toBe(false)
  })

  test("decks and cards follow the room's order, and a deck without votes is left out", () => {
    const decks = votesByDeck([
      { deck: 't-shirt', label: 'M', votes: 3 },
      { deck: 'fibonacci', label: '?', votes: 1 },
      { deck: 'fibonacci', label: '13', votes: 5 },
      { deck: 'fibonacci', label: '2', votes: 2 },
    ])
    expect(decks.map((deck) => deck.deck)).toEqual(['fibonacci', 't-shirt'])
    expect(decks[0]?.cards.map((card) => card.label)).toEqual([
      '1',
      '2',
      '3',
      '5',
      '8',
      '13',
      '21',
      '?',
    ])
  })
})
