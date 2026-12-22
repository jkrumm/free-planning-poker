/**
 * One demo table: the picked table (`@fpp/table`), or a part of it, on a frame the room's reducer played
 * (`playScript`), drawn at a fixed design size and fitted to its box by the stylesheet's zoom steps, so the still frame
 * in the HTML and the hydrated island take the same box and nothing shifts. The table is a picture of a room here: it
 * is inert and hidden from assistive technology, and the figure's caption or its section's heading says what it shows.
 */
import type { ReactNode } from 'react'
import type { ScriptFrame } from '@fpp/room-core/sim'
import { Table } from '@fpp/table'
import type { Intent, TableMessages, TablePart, TableSize } from '@fpp/table/contract'
import styles from './stage.module.css'

/** The laptop's table, which the build renders once to load the result card's code (warm.tsx). */
export const LAPTOP = { width: 1200, height: 640 } as const

/**
 * The design sizes: `felt` a standing table without the hand; `lying` the same felt lying, for a wide box; `story` the
 * round table beside the guide's text, drawn small and zoomed up; `card` the
 * result card alone, drawn narrow and zoomed large; `phone` the phone's, the hand at the bottom.
 */
export const SIZES = {
  felt: { width: 420, height: 560 },
  lying: { width: 640, height: 400 },
  story: { width: 420, height: 350 },
  card: { width: 336, height: 420 },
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
  /** A table a visitor may use (the hero's game, which reveals): it is no longer inert or hidden. */
  readonly onIntent?: (intent: Intent) => void
}

export function Stage({
  frame,
  size,
  messages,
  part = 'all',
  moving = false,
  center,
  docked = false,
  onIntent,
}: StageProps) {
  const picture = onIntent === undefined
  return (
    <div className={styles.fit} data-size={size}>
      <div
        className={styles[size]}
        data-frame={frame.index}
        data-playing={moving}
        inert={picture}
        aria-hidden={picture ? 'true' : undefined}
      >
        <Table
          view={frame.view}
          now={frame.now}
          size={SIZES[size]}
          preferences={{ calm: true, reducedMotion: !moving, sound: false, theme: 'light' }}
          messages={messages}
          onIntent={onIntent ?? ignore}
          effects={NO_EFFECTS}
          center={center}
          part={part}
          docked={docked}
          emphasizeReveal
        />
      </div>
    </div>
  )
}
