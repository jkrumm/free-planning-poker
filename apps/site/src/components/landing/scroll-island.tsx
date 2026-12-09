/**
 * A table that plays its step when the reader reaches it: the walkthrough's vote lands its cards, its reveal turns them,
 * the closing table gathers them into a consensus. The HTML holds the step's settled frame, still, and stands without
 * JavaScript (the walkthrough's crossfade is CSS). Once the island runs, the first time the element named by `trigger`
 * crosses the middle of the screen it shows the frame before the step and then the step's own frame with the table's
 * motion on, which is the room's own transition between the two. With reduced motion it never moves. Both frames were
 * played by the room's reducer at build time (frames.ts).
 */
import { useEffect, useState } from 'react'
import type { ScriptFrame } from '@fpp/room-core/sim'
import type { LandingMessages } from './catalogue.ts'
import { StillTable, type Invitation } from './still.tsx'
import { tableMessages } from './table-messages.ts'

export type ScrollTableProps = {
  /** The step's settled frame, and the one before it; without `before` the table only stands. */
  readonly after: ScriptFrame
  readonly before?: ScriptFrame
  /** The id of the element whose arrival in the middle of the screen plays the step; the table itself without it. */
  readonly trigger?: string
  readonly words: LandingMessages['app']
  readonly locale: string
  readonly invitation?: Invitation
}

/** The middle fifth of the screen: a step plays when its text is read, not when its edge appears. */
const MIDDLE = '-40% 0px -40% 0px'

export function ScrollTable({
  after,
  before,
  trigger,
  words,
  locale,
  invitation,
}: ScrollTableProps) {
  const [shown, setShown] = useState({ frame: after, moving: false })
  useEffect(() => {
    if (before === undefined || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return
    const target = trigger === undefined ? null : document.getElementById(trigger)
    if (target === null) return
    let frame = 0
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        setShown({ frame: before, moving: false })
        // Two frames later the table has drawn the step before, so the change to the step's own frame moves.
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => setShown({ frame: after, moving: true }))
        })
      },
      { rootMargin: MIDDLE },
    )
    observer.observe(target)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [after, before, trigger])
  return (
    <StillTable
      frame={shown.frame}
      messages={tableMessages(words, locale)}
      invitation={invitation}
      moving={shown.moving}
    />
  )
}
