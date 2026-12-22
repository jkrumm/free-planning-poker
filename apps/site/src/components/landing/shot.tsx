/**
 * A product shot (docs/v9/UX.md, The marketing site): the real table on frames the room's reducer played at build time.
 * The HTML holds the last frame, still; the island hydrates only when a visitor reaches for it (`client:interaction`)
 * and then plays the frames once, from the first to that same last frame, and rests there. The button plays them
 * again. With reduced motion nothing plays and the button is not shown (shot.module.css).
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { SitePhoneFrame } from 'basalt-ui/static'
import type { ScriptFrame } from '@fpp/room-core/sim'
import type { TablePart } from '@fpp/table/contract'
import { BasaltWords } from './basalt-words.tsx'
import type { LandingMessages } from './catalogue.ts'
import { Stage, type StageSize } from './stage.tsx'
import { tableMessages } from './table-messages.ts'
import styles from './shot.module.css'

/** How long the last frame keeps moving after it arrives: the reveal's wave ends within 1.6 s. */
const SETTLE_MS = 1600
/** A beat between the hydration and the first frame, so a pointer that only passed by sees the start. */
const START_MS = 160

export type ShotProps = {
  /** The frames the room's reducer played at build time (frames.ts); the last is the still. */
  readonly frames: readonly ScriptFrame[]
  /** The design size the table is drawn at (stage.tsx, SIZES). */
  readonly size: StageSize
  /** What it draws; the whole table by default. */
  readonly part?: TablePart
  readonly words: LandingMessages['app']
  readonly locale: string
  /** The button's words before and after the first play. */
  readonly play: { readonly first: string; readonly again: string }
}

export function Shot({ frames, size, part = 'all', words, locale, play }: ShotProps) {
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
  const messages = tableMessages(words, locale)
  const frame = frames[at.index]!
  const stage = (
    <BasaltWords locale={locale}>
      <Stage frame={frame} size={size} messages={messages} part={part} moving={at.moving} />
    </BasaltWords>
  )
  return (
    <div className={styles.shot}>
      <div className={styles[size]}>
        {size === 'phone' ? <SitePhoneFrame>{stage}</SitePhoneFrame> : stage}
      </div>
      <button type="button" className={styles.play} onClick={start} disabled={at.moving}>
        <svg className={styles.glyph} viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 1.8v8.4a.6.6 0 0 0 .9.5l7-4.2a.6.6 0 0 0 0-1L3.9 1.3a.6.6 0 0 0-.9.5Z" />
        </svg>
        {at.played ? play.again : play.first}
      </button>
    </div>
  )
}
