/**
 * A playing card: portrait, a light face with its value in two opposite corners and large in the centre, and one
 * designed back for every card. The type of a face follows the card's width, so a card reads at every size the table
 * deals it in. The value is drawn as generated content: a card's name for a reader is the accessible name of the
 * element that carries it ("Vote 5", "Settle on 5", "5"), never its three printed copies.
 */
import type { Vars } from './motion.ts'
import styles from './table.module.css'

const half = (value: number) => Math.round(value * 2) / 2
/** A label is measured in what a person sees as one character: "☕" is one, whatever it is made of. */
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(' ')

/** The sizes of a face's type and of the back's lattice, for a card this wide showing this label. */
export function cardVars(width: number, label: string | null): Vars {
  const length = label === null ? 1 : [...graphemes.segment(label)].length
  // A narrow card with corners gives its middle a little less, so the three values never touch.
  const tight = width >= 30 && width < 34 ? 0.9 : 1
  const factor = (length <= 1 ? 0.6 : length === 2 ? 0.5 : length === 3 ? 0.36 : 0.26) * tight
  return {
    '--fv': `${half(Math.max(8, width * factor))}px`,
    '--fi': `${half(Math.min(14, Math.max(8, width * 0.22)))}px`,
    '--lat': `${Math.max(4, Math.round(width / 8))}px`,
    '--ci': `${Math.max(2, Math.round(width * 0.075))}px`,
  }
}

/** How much of a face a card this wide can carry: corners from 30 px, their pips from 40 px. */
export const cornersOf = (width: number): 'full' | 'plain' | 'none' =>
  width >= 40 ? 'full' : width >= 30 ? 'plain' : 'none'

function Corner({
  label,
  pip,
  end,
}: {
  readonly label: string
  readonly pip: boolean
  readonly end: boolean
}) {
  return (
    <span
      className={end ? `${styles.corner} ${styles.cornerEnd}` : styles.corner}
      aria-hidden="true"
    >
      <span className={styles.label} data-label={label} />
      {pip ? <span className={styles.pip} /> : null}
    </span>
  )
}

export function Face({ label, width }: { readonly label: string; readonly width: number }) {
  const corners = cornersOf(width)
  return (
    <span className={styles.face}>
      {corners === 'none' ? null : <Corner label={label} pip={corners === 'full'} end={false} />}
      <span className={cx(styles.value, styles.label)} data-label={label} aria-hidden="true" />
      {corners === 'none' ? null : <Corner label={label} pip={corners === 'full'} end />}
    </span>
  )
}

export function Back() {
  return (
    <span className={styles.back}>
      <span className={styles.medal} />
    </span>
  )
}
