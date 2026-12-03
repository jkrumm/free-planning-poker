import { useState } from 'react'

/**
 * The room's live region (docs/v9/UX.md, Accessibility): one polite region whose text is the last line said. The same
 * line twice gets a trailing no-break space the second time, so a screen reader hears it again.
 */
export function useAnnouncer() {
  const [said, setSaid] = useState('')
  const announce = (text: string) => setSaid((was) => (was === text ? `${text}\u00a0` : text))
  const region = (
    <output aria-live="polite" className="sr-only" data-testid="announcer">
      {said}
    </output>
  )
  return { announce, region }
}
