import { useState } from 'react'

/** How many lines the region keeps: enough for a reader that is still behind, few enough to stay small. */
const KEPT = 8

/**
 * The room's live region, its one voice (docs/v9/UX.md, Accessibility): a polite log that every line is added to, so
 * a screen reader reads them one after another and none replaces the one before it.
 */
export function useAnnouncer() {
  const [lines, setLines] = useState<readonly { readonly id: number; readonly text: string }[]>([])
  const announce = (text: string) =>
    setLines((was) => [...was.slice(1 - KEPT), { id: (was.at(-1)?.id ?? 0) + 1, text }])
  const region = (
    <div role="log" aria-live="polite" className="sr-only" data-testid="announcer">
      {lines.map((line) => (
        <p key={line.id}>{line.text}</p>
      ))}
    </div>
  )
  return { announce, region }
}
