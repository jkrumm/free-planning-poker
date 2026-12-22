/**
 * The round bar's rules as pure functions: what the clocks read and what a key may send. Who has voted, who is
 * thinking, how a seat reads and which card typed keys name are room-core's (`roundStatus`, `seatStatus`,
 * `cardForKeys`).
 */
import type { Command, RoundView, Seat, View } from '@fpp/room-core/types'
import { currentRound } from '@fpp/room-core/view'

/** The elapsed time steps like v1's counter. */
const ELAPSED_STEP_MS = 5_000

/** How long the round has run, or ran until its reveal. */
export const elapsedOf = (round: RoundView, now: number): number =>
  Math.floor(Math.max(0, (round.revealedAt ?? now) - round.startedAt) / ELAPSED_STEP_MS) *
  ELAPSED_STEP_MS

/** Whole seconds until a deadline of the room, never below zero. */
export const secondsUntil = (endsAt: number, now: number): number =>
  Math.max(0, Math.ceil((endsAt - now) / 1000))

/** The round a key may vote in: the current one while it is voting, and only for a player. */
export function votingRound(view: View | null, self: Pick<Seat, 'role'> | null | undefined) {
  if (view === null || self?.role !== 'player') return undefined
  const round = currentRound(view)
  return round.state === 'voting' ? round : undefined
}

/** What R sends: while voting it throws the votes away; after the reveal it votes again, unless the topic is decided. */
export function resetCommand(view: View | null): Command | null {
  if (view === null) return null
  const round = currentRound(view)
  if (round.state === 'voting') return { type: 'poker.reset', payload: { round: round.id } }
  if (view.topics.some((topic) => topic.final?.round === round.id)) return null
  return { type: 'poker.revote', payload: { round: round.id } }
}
