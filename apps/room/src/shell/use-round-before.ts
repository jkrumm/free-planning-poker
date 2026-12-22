import type { View } from '@fpp/room-core/types'
import { roundBefore } from '@fpp/room-core/view'
import { useState } from 'react'

export type RoundEnds = NonNullable<ReturnType<typeof roundBefore>>

/**
 * What the topic's round before this one ran from and to, for as long as this one stands. The room drops that round as
 * this one is revealed (docs/v9/protocol.md, activity), and its result names it only from then on: so the page keeps
 * what it saw while people voted. Who opens the page after the reveal is told nothing.
 */
export function useRoundBefore(view: View | null): RoundEnds | null {
  const [kept, setKept] = useState<(RoundEnds & { readonly round: string }) | null>(null)
  const round = view?.activity.current
  const ends = view === null ? null : roundBefore(view)
  if (
    ends !== null &&
    round !== undefined &&
    (kept?.round !== round || kept.low !== ends.low || kept.high !== ends.high)
  )
    setKept({ ...ends, round })
  return kept !== null && kept.round === round ? kept : null
}
