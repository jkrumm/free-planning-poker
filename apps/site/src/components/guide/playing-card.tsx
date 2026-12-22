/** A card as the room's table draws it, without the table: its value in the middle, or its back. Static, a picture only. */
import s from './playing-card.module.css'

export type PlayingCardProps = {
  /** The value, or `null` for a card face down. */
  readonly label: string | null
}

// As on the table: a wide label is set smaller, so that it stays on the card.
const isWide = (label: string) => label.length > 2 || /^[A-Z]{2}$/.test(label)

export function PlayingCard({ label }: PlayingCardProps) {
  return (
    <span
      className={label === null ? `${s.card} ${s.back}` : s.card}
      data-long={label !== null && isWide(label) ? '' : undefined}
      aria-hidden="true"
    >
      {label}
    </span>
  )
}
