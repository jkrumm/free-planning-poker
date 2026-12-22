import { describe, expect, test } from 'bun:test'
import { DECKS, type RoundView, type SeatIndex, type View } from '@fpp/room-core/types'
import { elapsedOf, resetCommand, secondsUntil, votingRound } from './round.rules.ts'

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

describe('the clocks', () => {
  test('elapsed time steps by 5 s and stops at the reveal', () => {
    expect(elapsedOf(round, 14_900)).toBe(10_000)
    expect(elapsedOf({ ...round, revealedAt: 9_000 }, 99_000)).toBe(5_000)
    expect(elapsedOf(round, 0)).toBe(0)
    expect(secondsUntil(3_001, 1_000)).toBe(3)
    expect(secondsUntil(500, 1_000)).toBe(0)
  })
})

const viewOf = (state: 'voting' | 'revealed', decided: string | null = null) =>
  ({
    activity: { current: 'r', rounds: [{ ...round, state }] },
    topics: [{ final: decided === null ? null : { round: decided } }],
  }) as unknown as View

describe('what a key does', () => {
  test('a key votes only for a player, in the round that is voting', () => {
    const player = { role: 'player' } as const
    expect(votingRound(viewOf('voting'), player)?.id).toBe(round.id)
    expect(votingRound(viewOf('voting'), { role: 'spectator' })).toBeUndefined()
    expect(votingRound(viewOf('voting'), undefined)).toBeUndefined()
    expect(votingRound(viewOf('revealed'), player)).toBeUndefined()
    expect(votingRound(null, player)).toBeUndefined()
  })

  test('R resets while voting, votes again after the reveal, and does nothing once the topic is decided', () => {
    expect(resetCommand(viewOf('voting'))).toEqual({
      type: 'poker.reset',
      payload: { round: round.id },
    })
    expect(resetCommand(viewOf('revealed'))).toEqual({
      type: 'poker.revote',
      payload: { round: round.id },
    })
    expect(resetCommand(viewOf('revealed', round.id))).toBeNull()
    expect(resetCommand(null)).toBeNull()
  })
})
