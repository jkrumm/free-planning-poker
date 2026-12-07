/** The reveal tile: five votes from 3 to 13, and the cards turn into the spread. */
import type { ScriptFrame } from '@fpp/room-core/sim'
import type { LandingMessages } from './catalogue.ts'
import { Stage, usePlayback } from './stage.tsx'
import { tableMessages } from './table-messages.ts'

export type RevealTileProps = {
  /** The frames the room's reducer played at build time (frames.ts). */
  readonly frames: readonly ScriptFrame[]
  readonly words: LandingMessages['app']
  readonly locale: string
}

export function RevealTile({ frames, words, locale }: RevealTileProps) {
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
