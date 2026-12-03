import { statsStrings as words } from '../../strings.stats.en.ts'
import { readAt } from './model.ts'

/** The time of the figures an island shows: the snapshot's until the live answer arrives. */
export function ReadAt({ computedAt }: { computedAt: string }) {
  return (
    <p className="text-sm text-muted-foreground">
      {words.asOf} <time dateTime={computedAt}>{readAt(computedAt)}</time>
    </p>
  )
}
