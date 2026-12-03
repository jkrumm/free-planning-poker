/**
 * What this device knows of the pause after wrong passwords. The server closes a refused `hello` with the same code
 * whether the password was wrong or a pause is running (docs/v9/protocol.md), so the screen counts its own refusals:
 * the room pauses an address at the fifth within a minute, for a minute (room-core's `RUNTIME_LIMITS`, which the
 * test holds these to). A pause that other people's attempts started (ten on one room) cannot be seen from here.
 */
export const ADDRESS_ATTEMPTS = 5
export const WINDOW_MS = 60_000
export const PAUSE_MS = 60_000

export type Attempts = {
  /** The times of the refusals inside the window, oldest first. */
  readonly wrong: readonly number[]
  readonly pausedUntil: number
  /** A password is on its way and its answer is not yet counted. */
  readonly sent: boolean
}

/** Before any answer: the first connection may carry the password of the link or the one the device remembers. */
export const NO_ATTEMPTS: Attempts = { wrong: [], pausedUntil: 0, sent: true }

export const sending = (attempts: Attempts): Attempts => ({ ...attempts, sent: true })

/** One refusal of the password on its way; asked twice about the same one, it counts once. */
export function refused(attempts: Attempts, now: number): Attempts {
  if (!attempts.sent) return attempts
  const wrong = [...attempts.wrong.filter((time) => now - time < WINDOW_MS), now]
  if (wrong.length >= ADDRESS_ATTEMPTS)
    return { wrong: [], pausedUntil: now + PAUSE_MS, sent: false }
  return { wrong, pausedUntil: attempts.pausedUntil, sent: false }
}
