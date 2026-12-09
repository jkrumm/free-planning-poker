/**
 * A product shot (docs/v9/UX.md, The marketing site): the real table on frames the room's reducer played at build time.
 * The HTML holds the last frame, still; the island hydrates only when a visitor reaches for it (`client:interaction`)
 * and then plays the frames once, from the first to that same last frame, and rests there. The button plays them
 * again. With reduced motion nothing plays and the button is not shown (shot.module.css).
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ScriptFrame } from '@fpp/room-core/sim'
import type { TablePart } from '@fpp/table/contract'
import type { LandingMessages } from './catalogue.ts'
import { Stage, type StageSize } from './stage.tsx'
import { tableMessages, type TimerWords } from './table-messages.ts'
import styles from './shot.module.css'

/** How long the last frame keeps moving after it arrives: the reveal's wave ends within 1.6 s. */
const SETTLE_MS = 1600
/** A beat between the hydration and the first frame, so a pointer that only passed by sees the start. */
const START_MS = 160

export type ShotProps = {
  /** The frames the room's reducer played at build time (frames.ts); the last is the still. */
  readonly frames: readonly ScriptFrame[]
  /** One design size, or two that the stylesheet picks between by the figure's width: the wide one first. */
  readonly sizes: readonly StageSize[]
  /** What each size draws, in the order of `sizes`; the whole table by default. */
  readonly parts?: readonly TablePart[]
  readonly words: LandingMessages['app']
  readonly timer?: TimerWords
  readonly locale: string
  /** The button's words before and after the first play. */
  readonly play: { readonly first: string; readonly again: string }
}

export function Shot({ frames, sizes, parts = [], words, timer, locale, play }: ShotProps) {
  const last = frames.length - 1
  const [at, setAt] = useState({ index: last, moving: false, played: false })
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const start = useCallback(() => {
    clearTimeout(pending.current)
    const show = (index: number) => {
      setAt({ index, moving: true, played: true })
      const next = frames[index + 1]
      pending.current =
        next === undefined
          ? setTimeout(() => setAt({ index, moving: false, played: true }), SETTLE_MS)
          : setTimeout(() => show(index + 1), next.elapsed - frames[index]!.elapsed)
    }
    show(0)
  }, [frames])
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    pending.current = setTimeout(start, START_MS)
    return () => clearTimeout(pending.current)
  }, [start])
  const messages = tableMessages(words, locale, timer)
  const frame = frames[at.index]!
  return (
    <div className={styles.shot}>
      {sizes.map((size, nth) => (
        <div
          key={size}
          className={styles[size]}
          data-when={sizes.length === 1 ? undefined : nth === 0 ? 'wide' : 'narrow'}
        >
          <Stage
            frame={frame}
            size={size}
            messages={messages}
            part={parts[nth] ?? 'all'}
            moving={at.moving}
          />
        </div>
      ))}
      <button type="button" className={styles.play} onClick={start} disabled={at.moving}>
        <svg className={styles.glyph} viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 1.8v8.4a.6.6 0 0 0 .9.5l7-4.2a.6.6 0 0 0 0-1L3.9 1.3a.6.6 0 0 0-.9.5Z" />
        </svg>
        {at.played ? play.again : play.first}
      </button>
    </div>
  )
}
