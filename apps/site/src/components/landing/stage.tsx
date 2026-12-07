/**
 * One demo table: the picked table (`@fpp/table`) on frames the room's reducer played (`playScript`), drawn at a fixed
 * design size and fitted to its box by the stylesheet's zoom steps, so the static frame in the HTML and the hydrated
 * island take the same box and nothing shifts. The table is a picture of a room here: it is inert, and the figure's
 * caption says what it shows.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { ScriptFrame } from '@fpp/room-core/sim'
import { Table } from '@fpp/table'
import type { TableMessages, TableSize } from '@fpp/table/contract'
import styles from './stage.module.css'

/** The two design sizes: the hero's, and every tile's (the table's narrow layout needs 640 px of height). */
export const SIZES = {
  hero: { width: 420, height: 640 },
  tile: { width: 360, height: 640 },
} as const satisfies Record<string, TableSize>

/** How long the first, settled frame stands before a play starts, and how long the last one holds before the next. */
const START_MS = 1500
const HOLD_MS = 4500

const NO_EFFECTS: never[] = []
const ignore = () => {}

export type Playback = {
  readonly ref: React.RefObject<HTMLDivElement | null>
  readonly index: number
  /** False while the table stands still: before a play, out of view, or with reduced motion. */
  readonly moving: boolean
}

/**
 * Plays `frames` in a loop at the pace of their clock while the box is in view. The first render, the one in the HTML,
 * is the last frame, standing still; with reduced motion the box stays there and no timer runs.
 */
export function usePlayback(frames: readonly ScriptFrame[]): Playback {
  const ref = useRef<HTMLDivElement>(null)
  const last = frames.length - 1
  const [at, setAt] = useState({ index: last, moving: false })
  useEffect(() => {
    const element = ref.current
    if (element === null || last < 1) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let timer: ReturnType<typeof setTimeout> | undefined
    let index = last
    let visible = false
    const show = (next: number) => {
      index = next
      setAt({ index: next, moving: true })
      const following = frames[next + 1]
      const wait = following === undefined ? HOLD_MS : following.elapsed - frames[next]!.elapsed
      timer = setTimeout(() => show(following === undefined ? 0 : next + 1), wait)
    }
    const update = () => {
      clearTimeout(timer)
      if (still.matches) {
        index = last
        setAt({ index: last, moving: false })
        return
      }
      if (visible) timer = setTimeout(() => show(index === last ? 0 : index + 1), START_MS)
    }
    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting)
      update()
    })
    observer.observe(element)
    still.addEventListener('change', update)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
      still.removeEventListener('change', update)
    }
  }, [frames, last])
  return { ref, index: at.index, moving: at.moving }
}

export type StageProps = {
  readonly frame: ScriptFrame
  readonly size: keyof typeof SIZES
  readonly messages: TableMessages
  readonly playback?: Playback
  /** What the room puts at the centre of the table: the invitation while a person sits alone. */
  readonly center?: ReactNode
  /** Show the table and its bar only, cut above the hand: for a tile about the felt, not the cards. */
  readonly crop?: boolean
}

export function Stage({ frame, size, messages, playback, center, crop = false }: StageProps) {
  return (
    <div className={styles.fit}>
      <div
        ref={playback?.ref}
        className={[
          size === 'hero' ? styles.hero : styles.tile,
          crop ? styles.crop : undefined,
        ].join(' ')}
        data-frame={frame.index}
        data-playing={playback?.moving === true}
        inert
      >
        <Table
          view={frame.view}
          now={frame.now}
          size={SIZES[size]}
          preferences={{
            calm: true,
            reducedMotion: playback?.moving !== true,
            sound: false,
            theme: 'light',
          }}
          messages={messages}
          onIntent={ignore}
          effects={NO_EFFECTS}
          center={center}
        />
      </div>
    </div>
  )
}
