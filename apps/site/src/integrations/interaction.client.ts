/**
 * `client:interaction`: hydrate an island the first time a pointer moves over it, the keyboard focuses into it or a
 * finger touches it. The landing page's game and product shots stand in the HTML as the real table, and the table's
 * code loads only for a visitor who reaches for one (src/components/landing/AGENTS.md). A button pressed while that
 * code loads (a card picked at once, a tap) is pressed again once the island is awake, so the first press is never
 * lost. Astro inlines this file into the page once, beside its island loader (test/script-allowlist.ts).
 */
import type { ClientDirective } from 'astro'

const WAKE = ['pointerover', 'focusin', 'touchstart'] as const

const interaction: ClientDirective = (load, _options, element) => {
  let pressed: HTMLButtonElement | null = null
  const hold = (event: Event) => {
    if (event.target instanceof Element) pressed = event.target.closest('button') ?? pressed
  }
  const wake = async () => {
    for (const type of WAKE) element.removeEventListener(type, wake)
    element.addEventListener('click', hold)
    const hydrate = await load()
    await hydrate()
    element.removeEventListener('click', hold)
    if (pressed?.isConnected === true) pressed.click()
  }
  for (const type of WAKE) element.addEventListener(type, wake, { passive: true })
}

// oxlint-disable-next-line import/no-default-export -- Astro loads a client directive's entrypoint by its default export
export default interaction
