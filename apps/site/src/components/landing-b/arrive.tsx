/**
 * The first step of the story: the room as the person who opened it sees it, alone at the felt with the room's invite in
 * the middle (the room's own words, apps/room's invite-center.tsx), and the team arriving once the link is out. The
 * HTML holds the first frame, still; the island wakes when a visitor reaches for it (client:interaction), plays the
 * arrivals once and rests on the full table. Its button plays them again; with reduced motion nothing plays by itself,
 * and the button steps through the arrivals without movement. The table is docked, as the room mounts it.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { ScriptFrame } from '@fpp/room-core/sim'
import type { LandingMessages } from '../landing/catalogue.ts'
import { Stage } from '../landing/stage.tsx'
import { tableMessages } from '../landing/table-messages.ts'
import styles from './arrive.module.css'

/** A beat before the first arrival, so a pointer that only passed by sees the empty table first. */
const START_MS = 400
/** How long the last arrival keeps moving after it lands. */
const SETTLE_MS = 900

export type ArriveProps = {
  readonly frames: readonly ScriptFrame[]
  readonly words: LandingMessages['app']
  readonly locale: string
  readonly invite: { readonly heading: string; readonly text: string; readonly link: string }
  readonly play: { readonly first: string; readonly again: string }
}

export function Arrive({ frames, words, locale, invite, play }: ArriveProps) {
  const last = frames.length - 1
  const [at, setAt] = useState({ index: 0, moving: false, played: false })
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const start = useCallback(() => {
    clearTimeout(pending.current)
    // A click under reduced motion still plays the arrivals, seat by seat, with nothing moving.
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const show = (index: number) => {
      setAt({ index, moving: !still, played: true })
      const next = frames[index + 1]
      pending.current =
        next === undefined
          ? setTimeout(() => setAt({ index, moving: false, played: true }), SETTLE_MS)
          : setTimeout(() => show(index + 1), next.elapsed - frames[index]!.elapsed)
    }
    setAt({ index: 0, moving: !still, played: true })
    pending.current = setTimeout(() => show(1), START_MS)
  }, [frames])
  useEffect(() => {
    if (last < 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    pending.current = setTimeout(start, START_MS)
    return () => clearTimeout(pending.current)
  }, [start, last])
  const frame = frames[at.index]!
  // The room shows its invite while its opener sits alone.
  const center =
    at.index === 0 ? (
      <div className={styles.invite}>
        <p className={styles.heading}>{invite.heading}</p>
        <p>{invite.text}</p>
        <p className={styles.link} dir="ltr">
          {invite.link}
        </p>
      </div>
    ) : undefined
  return (
    <div className={styles.arrive}>
      <div className={styles.stage}>
        <Stage
          frame={frame}
          size="felt"
          part="felt"
          messages={tableMessages(words, locale)}
          moving={at.moving}
          center={center}
          docked
        />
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
