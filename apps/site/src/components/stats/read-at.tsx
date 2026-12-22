import { formatFor, readAt } from './model.ts'

/** When the figures on the page were read: on every page state, so a figure is never without its date. */
export function ReadAt({
  computedAt,
  locale,
  label,
}: {
  computedAt: string
  locale: string
  label: string
}) {
  return (
    <span>
      {label} <time dateTime={computedAt}>{readAt(computedAt, formatFor(locale))}</time>
    </span>
  )
}
