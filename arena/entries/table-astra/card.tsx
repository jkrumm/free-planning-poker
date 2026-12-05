import styles from './table.module.css'

export function CardFace({
  label,
  decorative = false,
}: {
  readonly label: string
  readonly decorative?: boolean
}) {
  return (
    <span className={styles.face} aria-hidden="true">
      <span className={styles.corner} data-label={label} />
      <span className={styles.faceValue} data-label={decorative ? label : undefined}>
        {decorative ? null : label}
      </span>
      <span className={styles.cornerEnd} data-label={label} />
    </span>
  )
}

export function CardBack() {
  return (
    <span className={styles.back} aria-hidden="true">
      <svg viewBox="0 0 60 88" className={styles.backArt} fill="none">
        <path d="M5 5H55V83H5Z M9 9H51V79H9Z" />
        <path d="M30 15 48 44 30 73 12 44Z M30 26 41 44 30 62 19 44Z M30 35 36 44 30 53 24 44Z" />
        <path d="M12 13 19 24M48 13 41 24M12 75 19 64M48 75 41 64M12 33V55M48 33V55" />
        <circle cx="30" cy="44" r="3" />
      </svg>
    </span>
  )
}

export function RangeMark({ high }: { readonly high: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={styles.rangeMark}
      data-high={high}
      aria-hidden="true"
    >
      <path d="M8 3v10m-4-4 4 4 4-4M3 3h10" />
    </svg>
  )
}
