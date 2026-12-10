/**
 * The round bar's clock rules as pure functions: what the clocks read. Who has voted, who
 * is thinking, how a seat reads and what a key votes are room-core's (`roundStatus`, `seatStatus`, `cardForKeys`).
 */
import type { RoundView } from '@fpp/room-core/types'

/** The elapsed time steps like v1's counter. */
const ELAPSED_STEP_MS = 5_000

/** How long the round has run, or ran until its reveal. */
export const elapsedOf = (round: RoundView, now: number): number =>
  Math.floor(Math.max(0, (round.revealedAt ?? now) - round.startedAt) / ELAPSED_STEP_MS) *
  ELAPSED_STEP_MS

/** Whole seconds until a deadline of the room, never below zero. */
export const secondsUntil = (endsAt: number, now: number): number =>
  Math.max(0, Math.ceil((endsAt - now) / 1000))
