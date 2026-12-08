import { describe, expect, test } from 'bun:test'
import { DECKS, type RoundView, type SeatIndex } from '@fpp/room-core/types'
import { elapsedOf, secondsUntil, spreadOf } from './round.rules.ts'

const five = DECKS.fibonacci.cards[3]!
const round = {
  id: 'r',
  state: 'voting',
  startedAt: 1_000,
  revealedAt: null,
  deck: DECKS.fibonacci,
  votes: [
    { seat: 1 as SeatIndex, card: null },
    { seat: 5 as SeatIndex, card: five },
  ],
} as unknown as RoundView

describe('the clocks and the spread', () => {
  test('elapsed time steps by 5 s and stops at the reveal', () => {
    expect(elapsedOf(round, 14_900)).toBe(10_000)
    expect(elapsedOf({ ...round, revealedAt: 9_000 }, 99_000)).toBe(5_000)
    expect(elapsedOf(round, 0)).toBe(0)
    expect(secondsUntil(3_001, 1_000)).toBe(3)
    expect(secondsUntil(500, 1_000)).toBe(0)
  })

  test('the spread runs along the deck', () => {
    expect(spreadOf(round)).toEqual({ low: '5', high: '5' })
    expect(spreadOf({ ...round, votes: [] })).toBeNull()
  })
})
