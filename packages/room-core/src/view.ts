/**
 * The client's side of the room: `evolveView` applies a published event to a seat's view, and gives the same view as
 * `project` on the server's new state. The one thing an event cannot tell a client is its own hidden card; the client
 * keeps it from its own command with `withOwnVote`.
 */
import type { Card } from './decks.ts'
import { activeTopic as activeTopicOf, evolveKernel, openTopics } from './kernel/kernel.evolve.ts'
import { allActiveVoted, evolveRounds, roundOf } from './poker/poker.evolve.ts'
import type { Event, Presence, RoundId, RoundView, Seat, Topic, View } from './protocol/types.ts'
import { type RoundSummary, summarize } from './summarize.ts'

export function evolveView(view: View, event: Event): View {
  const kernel = evolveKernel(view, event)
  const rounds = evolveRounds<Card | null>(view.activity, event, (previous, applied) =>
    applied.type === 'poker.voted' && applied.payload.seat === view.self
      ? (previous ?? null)
      : null,
  )
  if (kernel === view && rounds === view.activity) return view
  return { ...kernel, activity: { kind: 'poker', current: rounds.current, rounds: rounds.rounds } }
}

/** Sets this seat's own card in a round, as its `poker.vote` sent it: before or after the event arrives. */
export function withOwnVote(view: View, round: RoundId, card: Card): View {
  return {
    ...view,
    activity: {
      ...view.activity,
      rounds: view.activity.rounds.map((candidate) => {
        if (candidate.id !== round || candidate.state !== 'voting') return candidate
        const mine = candidate.votes.some((vote) => vote.seat === view.self)
        const votes = mine
          ? candidate.votes.map((vote) => (vote.seat === view.self ? { ...vote, card } : vote))
          : [...candidate.votes, { seat: view.self, card }]
        return { ...candidate, votes }
      }),
    },
  }
}

// Selectors.

export const currentRound = (view: View): RoundView => {
  const round = roundOf(view.activity, view.activity.current)
  if (round === undefined) throw new Error('a view has a current round')
  return round
}

export const ownSeat = (view: View): Seat | undefined =>
  view.seats.find((seat) => seat.index === view.self)

export { activeTopicOf, openTopics }

/** The latest round of a topic: what `poker.settle` and `poker.revote` name. */
export const latestRound = (view: View, topic: Topic['id']): RoundView | undefined =>
  view.activity.rounds.findLast((round) => round.topic === topic)

/**
 * What the topic's last revealed round before the current one ran from and to; `null` for a first round. The room holds
 * one revealed round a topic (docs/v9/protocol.md), so the answer is there only until the current round is revealed: who
 * wants to say it after that keeps it.
 */
export function roundBefore(view: View): RoundSummary['ends'] {
  const round = currentRound(view)
  const earlier = view.activity.rounds.findLast(
    ({ id, topic, state }) => id !== round.id && topic === round.topic && state === 'revealed',
  )
  return earlier === undefined ? null : summarize(earlier).ends
}

/** After this much of a round the bar names who is still thinking, once somebody has voted. */
export const MISSING_AFTER_MS = 20_000

export type Voter = { readonly seat: Seat; readonly voted: boolean }

/** How a seat reads, for its accessible name and any text the entry shows beside it. */
export type SeatStatus =
  | 'voted'
  | 'waiting'
  | 'away'
  | 'reconnecting'
  | 'gone'
  | 'spectator'
  | 'revealed'

export type SeatState = {
  readonly status: SeatStatus
  readonly voted: boolean
  /** Why a seat is not active; `null` for an active one. */
  readonly absent: Exclude<Presence, 'active'> | null
}

export type RoundStatus = {
  readonly phase: 'voting' | 'countdown' | 'revealed'
  /** Who the meter counts: every player at the table, a gone one only while their card is in; never a spectator. */
  readonly voters: readonly Voter[]
  readonly voted: number
  /** The active players a reveal would cut off. */
  readonly thinking: number
  /** `allActiveVoted`, the condition of the server's automatic reveal. */
  readonly everyoneVoted: boolean
  /** The bar names who is missing: 20 s into a voting round in which some have voted and some have not. */
  readonly missing: boolean
  readonly canReveal: boolean
  /** A decision on the round wins over voting again: the room refuses it (docs/v9/ARCHITECTURE.md, Races). */
  readonly canRevote: boolean
  readonly canNext: boolean
}

/**
 * The round as a seat reads it. Takes a view that already holds the own card (the client's `tableView`), so the
 * client's one overlay stays the only one.
 */
export function roundStatus(view: View, now: number): RoundStatus {
  const round = currentRound(view)
  const voters = view.seats
    .filter((seat) => seat.role === 'player')
    .map((seat) => ({ seat, voted: votedIn(round, seat) }))
    .filter((voter) => voter.voted || voter.seat.presence !== 'gone')
  const voted = voters.filter((voter) => voter.voted).length
  const topic = activeTopicOf(view)
  return {
    phase: phaseOf(round),
    voters,
    voted,
    thinking: voters.filter((voter) => !voter.voted && voter.seat.presence === 'active').length,
    everyoneVoted: allActiveVoted(view, round),
    missing:
      round.state === 'voting' &&
      now - round.startedAt >= MISSING_AFTER_MS &&
      voted > 0 &&
      voted < voters.length,
    canReveal: round.state === 'voting' && voted > 0,
    canRevote: round.state === 'revealed' && topic?.final?.round !== round.id,
    canNext: round.state === 'revealed',
  }
}

/** How a seat reads in the round the view shows: its status, whether it has a card, and why it is away. */
export function seatStatus(view: View, seat: Seat): SeatState {
  const round = currentRound(view)
  const voted = votedIn(round, seat)
  return {
    status: statusOf(round, seat, voted),
    voted,
    absent: seat.presence === 'active' ? null : seat.presence,
  }
}

const votedIn = (round: RoundView, seat: Seat): boolean =>
  round.votes.some((vote) => vote.seat === seat.index)

const phaseOf = (round: RoundView): RoundStatus['phase'] => {
  if (round.state === 'revealed') return 'revealed'
  return round.countdown === null ? 'voting' : 'countdown'
}

function statusOf(round: RoundView, seat: Seat, voted: boolean): SeatStatus {
  if (seat.role === 'spectator') return 'spectator'
  if (seat.presence !== 'active') return seat.presence
  if (round.state === 'revealed') return voted ? 'revealed' : 'waiting'
  return voted ? 'voted' : 'waiting'
}
