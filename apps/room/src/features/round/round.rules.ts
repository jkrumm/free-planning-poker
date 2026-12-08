/**
 * The round bar's clock and key rules as pure functions: what a key votes and what the clocks read. Who has voted, who
 * is thinking and how a seat reads are room-core's (`roundStatus`, `seatStatus`).
 */
import type { Card, Deck, RoundView } from '@fpp/room-core/types'

/** The elapsed time steps like v1's counter. */
const ELAPSED_STEP_MS = 5_000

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
