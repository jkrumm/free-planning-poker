import { statsStrings as words } from '../../strings.stats.en.ts'
import { readAt } from './model.ts'

/** The time of the figures: the snapshot's until a live answer arrives. */
export function ReadAt({ computedAt }: { computedAt: string }) {
  return (
    <span>
      {words.asOf} <time dateTime={computedAt}>{readAt(computedAt)}</time>
    </span>
  )
}
