/**
 * One demo table: the picked table (`@fpp/table`) on a frame the room's reducer played (`playScript`), drawn at a
 * fixed design size and fitted to its box by the stylesheet's zoom steps, so the still frame in the HTML and the
 * hydrated island take the same box and nothing shifts. A detail shot is a window onto a larger table: the table keeps
 * its own size and layout, and the box shows the part of it that the section is about. The table is a picture of a
 * room here: it is inert and hidden from assistive technology, and the figure's caption or its section's heading says
 * what it shows.
 */
import type { ReactNode } from 'react'
import type { ScriptFrame } from '@fpp/room-core/sim'
import { Table } from '@fpp/table'
import type { TableMessages, TablePart, TableSize } from '@fpp/table/contract'
import styles from './stage.module.css'

type Shot = TableSize & {
  /** The table's own box, when the shot is a window onto a larger one; where the window starts is the stylesheet's. */
  readonly table?: TableSize
}

const LAPTOP = { width: 1200, height: 640 } as const

/**
 * The design sizes. `wide` is the laptop's table with the result card beside it (the table lies wide from 1100 px);
 * `room` the left of it, the felt and its seats; `result` the right of it, the result card; `phone` the phone's, the
 * hand at the bottom; `felt` a standing table without the hand.
 */
export const SIZES = {
  wide: LAPTOP,
  room: { width: 784, height: 580, table: LAPTOP },
  result: { width: 392, height: 416, table: LAPTOP },
  phone: { width: 380, height: 760 },
  felt: { width: 420, height: 560 },
} as const satisfies Record<string, Shot>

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
  const shot: Shot = SIZES[size]
  return (
    <div className={styles.fit} data-size={size}>
      <div
        className={styles[size]}
        data-frame={frame.index}
        data-playing={moving}
        inert
        aria-hidden="true"
      >
        <div className={styles.window}>
          <Table
            view={frame.view}
            now={frame.now}
            size={shot.table ?? shot}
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
    </div>
  )
}
