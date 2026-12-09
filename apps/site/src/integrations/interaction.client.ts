/**
 * `client:interaction`: hydrate an island the first time a pointer moves over it, the keyboard focuses into it or a
 * finger touches it. The landing page's product shots stand in the HTML as still frames of the real table, and the
 * table's code loads only for a visitor who reaches for one (src/components/landing/AGENTS.md). Astro inlines this
 * file into the page once, beside its island loader (test/script-allowlist.ts).
 */
import type { ClientDirective } from 'astro'

const WAKE = ['pointerover', 'focusin', 'touchstart'] as const

const interaction: ClientDirective = (load, _options, element) => {
  const wake = async () => {
    for (const type of WAKE) element.removeEventListener(type, wake)
    const hydrate = await load()
    await hydrate()
  }
  for (const type of WAKE) element.addEventListener(type, wake, { passive: true })
}

// oxlint-disable-next-line import/no-default-export -- Astro loads a client directive's entrypoint by its default export
export default interaction
