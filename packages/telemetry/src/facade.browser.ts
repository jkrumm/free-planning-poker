/**
 * The browser's product events: `track` calls `window.umami.track` when Umami's script is present and does nothing
 * otherwise, so the room and the site run the same code with and without it (no cookie, no banner: invariant 10).
 * Errors are facade.reporter.ts's, a file of its own so that a page that only counts loads none of it.
 */
import type { UmamiData, UmamiEvent } from './funnel-registry.ts'

type UmamiScript = { readonly track: (event: string, data?: Record<string, unknown>) => unknown }

export function track<E extends UmamiEvent>(event: E, data: UmamiData<E>): void {
  const script = (globalThis as { umami?: UmamiScript }).umami
  if (typeof script?.track !== 'function') return
  try {
    script.track(event, { ...data })
  } catch {
    // Measurement never breaks the product.
  }
}
