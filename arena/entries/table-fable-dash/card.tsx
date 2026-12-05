/**
 * A playing card: portrait, a plain light face with its value once, large, in the middle, and one designed back for
 * every card. The value's size follows the card's width, so a card reads at every size the table deals it in. The
 * value is drawn as generated content: a card's name for a reader is the accessible name of the element that carries
 * it ("Vote 5", "5"), never the print on its face.
 */
import type { Vars } from './motion.ts'
import styles from './table.module.css'

const half = (value: number) => Math.round(value * 2) / 2
/** A label is measured in what a person sees as one character: "☕" is one, whatever it is made of. */
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

/** The size of a face's value and of the back's lattice, for a card this wide showing this label. */
export function cardVars(width: number, label: string | null): Vars {
  const length = label === null ? 1 : [...graphemes.segment(label)].length
  const factor = length <= 1 ? 0.6 : length === 2 ? 0.5 : length === 3 ? 0.38 : 0.28
  return {
    '--fv': `${half(Math.max(9, width * factor))}px`,
    '--lat': `${Math.max(4, Math.round(width / 8))}px`,
    '--ci': `${Math.max(2, Math.round(width * 0.075))}px`,
  }
}

export function Face({ label }: { readonly label: string }) {
  return (
    <span className={styles.face}>
      <span className={`${styles.value} ${styles.label}`} data-label={label} aria-hidden="true" />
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
