/**
 * The round bar's rules as pure functions: who counts, who is waited for, what a key votes and what the clocks read.
 */
import type { RoomClientState } from '@fpp/room-client'
import type { Card, Deck, RoundView, Seat, View } from '@fpp/room-core/types'

/** After this much of a round the bar names who is still thinking, once somebody has voted. */
export const MISSING_AFTER_MS = 20_000
/** The elapsed time steps like v1's counter. */
const ELAPSED_STEP_MS = 5_000

export type Voter = { readonly seat: Seat; readonly voted: boolean }

/** Whether a seat has a card in the round; the own seat's as the person sees it, before the room has answered. */
function hasVoted(view: View, round: RoundView, ownVote: RoomClientState['ownVote'], seat: Seat) {
  if (seat.index === view.self && ownVote?.round === round.id) return true
  return round.votes.some((vote) => vote.seat === seat.index)
}

/**
 * Who the meter counts, one segment each: every player at the table, away and reconnecting ones included because they
 * may still vote, and a player who is gone only while their card is in the round. A spectator never counts.
 */
export function votersOf(
  view: View,
  round: RoundView,
  ownVote: RoomClientState['ownVote'],
): readonly Voter[] {
  return view.seats
    .filter((seat) => seat.role === 'player')
    .map((seat) => ({ seat, voted: hasVoted(view, round, ownVote, seat) }))
    .filter((voter) => voter.voted || voter.seat.presence !== 'gone')
}

/** The players a reveal would cut off: active ones without a card, as auto reveal counts them. */
export const thinkingOf = (voters: readonly Voter[]): number =>
  voters.filter((voter) => !voter.voted && voter.seat.presence === 'active').length

/** Whether the bar names the missing: 20 s into a voting round in which somebody has voted. */
export const namesMissing = (round: RoundView, voters: readonly Voter[], now: number): boolean =>
  round.state === 'voting' &&
  now - round.startedAt >= MISSING_AFTER_MS &&
  voters.some((voter) => voter.voted) &&
  voters.some((voter) => !voter.voted)

/** The card the key of a position votes, counted from 1 along the room's deck; none beyond the deck. */
export const cardAt = (deck: Deck, position: number): Card | undefined => deck.cards[position - 1]

/** How long the round has run, or ran until its reveal. */
export const elapsedOf = (round: RoundView, now: number): number =>
  Math.floor(Math.max(0, (round.revealedAt ?? now) - round.startedAt) / ELAPSED_STEP_MS) *
  ELAPSED_STEP_MS

/** Whole seconds until a deadline of the room, never below zero. */
export const secondsUntil = (endsAt: number, now: number): number =>
  Math.max(0, Math.ceil((endsAt - now) / 1000))

/** The lowest and highest estimate played, by their place in the deck; `null` without an estimate. */
export function spreadOf(round: RoundView): { readonly low: string; readonly high: string } | null {
  const played = round.deck.cards.filter((card) =>
    round.votes.some((vote) => vote.card?.label === card.label),
  )
  const low = played.at(0)
  const high = played.at(-1)
  return low === undefined || high === undefined ? null : { low: low.label, high: high.label }
}
