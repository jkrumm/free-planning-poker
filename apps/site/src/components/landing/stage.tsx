/**
 * One demo table: the picked table (`@fpp/table`), or a part of it, on a frame the room's reducer played
 * (`playScript`), drawn at a fixed design size and fitted to its box by the stylesheet's zoom steps, so the still frame
 * in the HTML and the hydrated island take the same box and nothing shifts. The table is a picture of a room here: it
 * is inert and hidden from assistive technology, and the figure's caption or its section's heading says what it shows.
 */
import type { ReactNode } from 'react'
import type { ScriptFrame } from '@fpp/room-core/sim'
import { Table } from '@fpp/table'
import type { TableMessages, TablePart, TableSize } from '@fpp/table/contract'
import styles from './stage.module.css'

/** The laptop's table, which the build renders once to load the result card's code (warm.tsx). */
export const LAPTOP = { width: 1200, height: 640 } as const

/**
 * The design sizes: `felt` a standing table without the hand; `card` the result card alone, drawn narrow and zoomed
 * large; `phone` the phone's, the hand at the bottom.
 */
export const SIZES = {
  felt: { width: 420, height: 560 },
  card: { width: 336, height: 400 },
  phone: { width: 380, height: 760 },
} as const satisfies Record<string, TableSize>

export type StageSize = keyof typeof SIZES

const NO_EFFECTS: never[] = []
const ignore = () => {}

export type StageProps = {
  readonly frame: ScriptFrame
  readonly size: StageSize
  readonly messages: TableMessages
  readonly part?: TablePart
  /** True while the frames play: the table moves only then. */
  readonly moving?: boolean
  readonly center?: ReactNode
  /** Leave the round's strip out, as a table docked in the room does: the film's captions say what it would. */
  readonly docked?: boolean
}

export function Stage({
  frame,
  size,
  messages,
  part = 'all',
  moving = false,
  center,
  docked = false,
}: StageProps) {
  return (
    <div className={styles.fit} data-size={size}>
      <div
        className={styles[size]}
        data-frame={frame.index}
        data-playing={moving}
        inert
        aria-hidden="true"
      >
        <Table
          view={frame.view}
          now={frame.now}
          size={SIZES[size]}
          preferences={{ calm: true, reducedMotion: !moving, sound: false, theme: 'light' }}
          messages={messages}
          onIntent={ignore}
          effects={NO_EFFECTS}
          center={center}
          part={part}
          docked={docked}
        />
      </div>
    </div>
  )
}
