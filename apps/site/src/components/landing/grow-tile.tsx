/** The growing tile: a table of 3 fills up to 30 seats and steps down to smaller seats on the way. */
import type { ScriptFrame } from '@fpp/room-core/sim'
import type { LandingMessages } from './catalogue.ts'
import { Stage, usePlayback } from './stage.tsx'
import { tableMessages } from './table-messages.ts'

export type GrowTileProps = {
  /** The frames the room's reducer played at build time (frames.ts). */
  readonly frames: readonly ScriptFrame[]
  readonly words: LandingMessages['app']
  readonly locale: string
}

export function GrowTile({ frames, words, locale }: GrowTileProps) {
  const playback = usePlayback(frames)
  return (
    <Stage
      frame={frames[playback.index]!}
      size="tile"
      messages={tableMessages(words, locale)}
      playback={playback}
    />
  )
}
