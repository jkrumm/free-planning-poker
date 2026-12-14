/**
 * The reveal captured from a room of the API (apps/api/scripts/capture-reveal.ts), as lab A prints it: the proof that no
 * card is on the wire before the reveal.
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
