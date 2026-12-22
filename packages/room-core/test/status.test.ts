import { describe, expect, test } from 'bun:test'
import { DECKS } from '../src/decks.ts'
import type { Presence, Role, RoundView, Seat, View } from '../src/protocol/types.ts'
import type { SeatIndex } from '../src/values.ts'
import { MISSING_AFTER_MS, roundBefore, roundStatus, seatStatus } from '../src/view.ts'

const seat = (index: number, role: Role = 'player', presence: Presence = 'active'): Seat =>
  ({ index: index as SeatIndex, name: `S${index}`, avatar: 'a', role, presence }) as Seat

const five = DECKS.fibonacci.cards[3]!
const vote = (index: number) => ({ seat: index as SeatIndex, card: five })

const roundOf = (patch: Partial<RoundView> = {}): RoundView =>
  ({
    id: 'r',
    topic: 't',
    no: 1,
    attempt: 1,
    state: 'voting',
    startedAt: 1_000,
    revealedAt: null,
    countdown: null,
    timerEndsAt: null,
    armed: true,
    deck: DECKS.fibonacci,
    votes: [],
    ...patch,
  }) as unknown as RoundView

/** The table: seat 0 is the viewer; 2 is away, 3 and 5 are gone, 4 watches. */
const [me, one, away, gone, watcher, lost] = [
  seat(0),
  seat(1),
  seat(2, 'player', 'away'),
  seat(3, 'player', 'gone'),
  seat(4, 'spectator'),
  seat(5, 'player', 'gone'),
]
const table = [me, one, away, gone, watcher, lost]

/** A view of one round; `decidedOn` names the round the active topic was decided on. */
const viewOf = (round: RoundView, seats: readonly Seat[], decidedOn?: string): View =>
  ({
    self: 0,
    seats,
    activity: { kind: 'poker', current: round.id, rounds: [round] },
    topics: [
      { id: 't', state: 'active', final: decidedOn === undefined ? null : { round: decidedOn } },
    ],
  }) as unknown as View

const meeting = () => viewOf(roundOf({ votes: [vote(1), vote(5)] }), table)
const revealed = (votes = [vote(1)]) =>
  viewOf(roundOf({ state: 'revealed', revealedAt: 2_000, votes }), table)

describe('who the meter counts', () => {
  test('every player at the table and a gone one with a card; never a spectator', () => {
    const status = roundStatus(meeting(), 1_000)
    expect(status.voters.map((voter) => [voter.seat.index as number, voter.voted])).toEqual([
      [0, false],
      [1, true],
      [2, false],
      [5, true],
    ])
    expect(status.voted).toBe(2)
    // Only the active player without a card holds a reveal back.
    expect(status.thinking).toBe(1)
  })

  test('the own card counts once it is in the view', () => {
    const own = viewOf(roundOf({ votes: [vote(0), vote(1), vote(5)] }), table)
    expect(roundStatus(own, 1_000).thinking).toBe(0)
  })
})

describe('the missing', () => {
  test('named 20 s into a round in which somebody has voted', () => {
    const view = meeting()
    expect(roundStatus(view, 1_000 + MISSING_AFTER_MS - 1).missing).toBe(false)
    expect(roundStatus(view, 1_000 + MISSING_AFTER_MS).missing).toBe(true)
    const none = viewOf(roundOf(), table)
    expect(roundStatus(none, 1_000 + MISSING_AFTER_MS).missing).toBe(false)
  })
})

describe('how a seat reads', () => {
  test('a spectator reads as a spectator, whatever the round holds', () => {
    expect(seatStatus(meeting(), watcher)).toEqual({
      status: 'spectator',
      voted: false,
      absent: null,
    })
  })

  test('an absent seat reads as its presence, a reconnecting one with its card as well', () => {
    expect(seatStatus(meeting(), away)).toEqual({ status: 'away', voted: false, absent: 'away' })
    expect(seatStatus(meeting(), gone)).toEqual({ status: 'gone', voted: false, absent: 'gone' })
    const reconnecting = seat(1, 'player', 'reconnecting')
    expect(seatStatus(meeting(), reconnecting)).toEqual({
      status: 'reconnecting',
      voted: true,
      absent: 'reconnecting',
    })
  })

  test('an active seat waits, then is voted, then shows as revealed', () => {
    expect(seatStatus(meeting(), me).status).toBe('waiting')
    expect(seatStatus(meeting(), one).status).toBe('voted')
    expect(seatStatus(revealed(), one).status).toBe('revealed')
    expect(seatStatus(revealed(), me).status).toBe('waiting')
    expect(seatStatus(meeting(), one).absent).toBeNull()
  })
})

describe('what a round waits for', () => {
  test('a reveal needs a card in a round still open', () => {
    expect(roundStatus(viewOf(roundOf(), table), 1_000).canReveal).toBe(false)
    expect(roundStatus(meeting(), 1_000).canReveal).toBe(true)
    expect(roundStatus(revealed(), 2_000).canReveal).toBe(false)
  })

  test('everyone has voted when each active player has a card, away and gone ones aside', () => {
    expect(roundStatus(viewOf(roundOf({ votes: [vote(1)] }), table), 1_000).everyoneVoted).toBe(
      false,
    )
    expect(
      roundStatus(viewOf(roundOf({ votes: [vote(0), vote(1)] }), table), 1_000).everyoneVoted,
    ).toBe(true)
  })

  test('nobody is everyone when no player is active', () => {
    const watching = viewOf(roundOf(), [watcher, gone])
    expect(roundStatus(watching, 1_000).everyoneVoted).toBe(false)
  })

  test('a revealed round can be voted again or moved on from, unless its topic is decided on it', () => {
    const open = roundStatus(revealed(), 2_000)
    expect(open.canRevote).toBe(true)
    expect(open.canNext).toBe(true)
    const decided = roundStatus(
      viewOf(roundOf({ state: 'revealed', revealedAt: 2_000 }), table, 'r'),
      2_000,
    )
    expect(decided.canRevote).toBe(false)
    expect(decided.canNext).toBe(true)
    const voting = roundStatus(meeting(), 1_000)
    expect(voting.canRevote).toBe(false)
    expect(voting.canNext).toBe(false)
  })

  test('a round counts down while an automatic reveal is armed', () => {
    const countdown = roundOf({
      votes: [vote(1)],
      countdown: { cause: 'votes', endsAt: 5_000 } as unknown as RoundView['countdown'],
    })
    expect(roundStatus(viewOf(countdown, table), 1_000).phase).toBe('countdown')
    expect(roundStatus(meeting(), 1_000).phase).toBe('voting')
    expect(roundStatus(revealed(), 2_000).phase).toBe('revealed')
  })
})

describe('the round before', () => {
  const before = (patch: Partial<RoundView>, card: string) =>
    roundOf({
      id: 'before' as RoundView['id'],
      state: 'revealed',
      votes: [
        vote(0),
        {
          seat: 1 as SeatIndex,
          card: DECKS.fibonacci.cards.find((one) => one.label === card)!,
        },
      ],
      ...patch,
    })
  const viewWith = (...earlier: RoundView[]): View => {
    const view = viewOf(roundOf({ no: 3 }), table)
    return {
      ...view,
      activity: { ...view.activity, rounds: [...earlier, ...view.activity.rounds] },
    }
  }

  test('ran from its lowest to its highest card, on this topic alone', () => {
    expect(roundBefore(viewWith())).toBeNull()
    expect(roundBefore(viewWith(before({}, '21')))).toEqual({ low: '5', high: '21' })
    expect(roundBefore(viewWith(before({ topic: 'other' as RoundView['topic'] }, '21')))).toBeNull()
  })
})
