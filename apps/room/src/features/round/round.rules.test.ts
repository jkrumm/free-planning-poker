import { describe, expect, test } from 'bun:test'
import { DECKS, type RoundView, type SeatIndex, type View } from '@fpp/room-core/types'
import {
  cardAt,
  elapsedOf,
  MISSING_AFTER_MS,
  namesMissing,
  secondsUntil,
  spreadOf,
  thinkingOf,
  votersOf,
} from './round.rules.ts'

const seat = (index: number, role: 'player' | 'spectator', presence = 'active') =>
  ({
    index: index as SeatIndex,
    name: `S${index}`,
    avatar: 'a',
    role,
    presence,
  }) as View['seats'][0]

const view = {
  self: 0 as SeatIndex,
  seats: [
    seat(0, 'player'),
    seat(1, 'player'),
    seat(2, 'player', 'away'),
    seat(3, 'player', 'gone'),
    seat(4, 'spectator'),
    seat(5, 'player', 'gone'),
  ],
} as unknown as View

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

describe('who the meter counts', () => {
  test('every player at the table and a gone one with a card; never a spectator', () => {
    const voters = votersOf(view, round, null)
    expect(voters.map((voter) => [voter.seat.index as number, voter.voted])).toEqual([
      [0, false],
      [1, true],
      [2, false],
      [5, true],
    ])
    // Only the active player without a card holds a reveal back.
    expect(thinkingOf(voters)).toBe(1)
  })

  test("the own card counts before the room's answer", () => {
    const voters = votersOf(view, round, { round: 'r', card: '5', pending: true })
    expect(thinkingOf(voters)).toBe(0)
  })
})

describe('the missing and the clocks', () => {
  test('names the missing 20 s into a round with a vote', () => {
    const voters = votersOf(view, round, null)
    expect(namesMissing(round, voters, 1_000 + MISSING_AFTER_MS - 1)).toBe(false)
    expect(namesMissing(round, voters, 1_000 + MISSING_AFTER_MS)).toBe(true)
    const none = votersOf(view, { ...round, votes: [] }, null)
    expect(namesMissing(round, none, 1_000 + MISSING_AFTER_MS)).toBe(false)
  })

  test('elapsed time steps by 5 s and stops at the reveal', () => {
    expect(elapsedOf(round, 14_900)).toBe(10_000)
    expect(elapsedOf({ ...round, revealedAt: 9_000 }, 99_000)).toBe(5_000)
    expect(elapsedOf(round, 0)).toBe(0)
    expect(secondsUntil(3_001, 1_000)).toBe(3)
    expect(secondsUntil(500, 1_000)).toBe(0)
  })

  test('a key votes the card at its place, none beyond the deck', () => {
    expect(cardAt(DECKS.fibonacci, 3)?.label).toBe('3')
    expect(cardAt(DECKS['t-shirt'], 3)?.label).toBe('M')
    expect(cardAt(DECKS['modified-fibonacci'], 10)?.label).toBe('40')
    expect(cardAt(DECKS.fibonacci, 10)).toBeUndefined()
  })

  test('the spread runs along the deck', () => {
    expect(spreadOf(round)).toEqual({ low: '5', high: '5' })
    expect(spreadOf({ ...round, votes: [] })).toBeNull()
  })
})
