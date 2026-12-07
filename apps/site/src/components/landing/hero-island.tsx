/** The hero's live table (docs/v9/UX.md, The marketing site): six scripted people play a round that splits and a
 * second that agrees. The HTML holds its settled last frame; the island plays the rounds once it is in view, and with
 * reduced motion it never moves. */
import type { ScriptFrame } from '@fpp/room-core/sim'
import type { LandingMessages } from './catalogue.ts'
import { Stage, usePlayback } from './stage.tsx'
import { tableMessages } from './table-messages.ts'

export type HeroTableProps = {
  /** The frames the room's reducer played at build time (frames.ts). */
  readonly frames: readonly ScriptFrame[]
  readonly words: LandingMessages['app']
  readonly locale: string
}

export function HeroTable({ frames, words, locale }: HeroTableProps) {
  const playback = usePlayback(frames)
  return (
    <Stage
      frame={frames[playback.index]!}
      size="hero"
      messages={tableMessages(words, locale)}
      playback={playback}
      crop
    />
  )
}
