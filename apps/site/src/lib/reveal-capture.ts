/**
 * The reveal captured from a room of the API (apps/api/scripts/capture-reveal.ts), as the landing page prints it: the
 * proof that no card is on the wire before the reveal.
 */
import type { ServerFrame } from '@fpp/room-core/types'
import captured from '../data/reveal-capture.json'

export const capture = captured as unknown as {
  readonly before: readonly ServerFrame[]
  readonly reveal: ServerFrame
}

/** Every non-null `card` anywhere in a frame. */
export function cardsIn(value: unknown): unknown[] {
  if (Array.isArray(value)) return value.flatMap(cardsIn)
  if (typeof value !== 'object' || value === null) return []
  return Object.entries(value).flatMap(([key, held]) =>
    key === 'card' && held !== null ? [held] : cardsIn(held),
  )
}

/** How many of the votes the page prints before it says there are more. */
const SHOWN_VOTES = 3

export type ShownMessages = {
  /** The first vote messages, each as the socket carried it. */
  readonly before: readonly string[]
  /** How many more the capture holds. */
  readonly more: number
  /** The reveal message, its result record cut to an ellipsis. */
  readonly after: string
}

export function shownMessages(): ShownMessages {
  const voted = capture.before.filter(
    (frame) => frame.frame === 'evt' && frame.type === 'poker.voted',
  )
  const { reveal } = capture
  if (reveal.frame !== 'evt' || reveal.type !== 'poker.revealed')
    throw new Error('the capture holds no reveal')
  return {
    before: voted.slice(0, SHOWN_VOTES).map((frame) => JSON.stringify(frame)),
    more: voted.length - SHOWN_VOTES,
    after: JSON.stringify({ ...reveal, payload: { ...reveal.payload, result: '…' } }),
  }
}
