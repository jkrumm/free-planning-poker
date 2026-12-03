/**
 * Where the page's errors are captured, once each (docs/v9/ENGINEERING.md, Code patterns): the browser's global
 * handlers and the router's one catch hook. `main.tsx` installs both, so this module imports nothing of the room.
 */
import type { BrowserTelemetry } from '@fpp/telemetry/browser'

type Target = Pick<EventTarget, 'addEventListener'>

export function captureGlobalErrors(target: Target, telemetry: BrowserTelemetry): void {
  target.addEventListener('error', (event) => {
    // A script of another origin or a browser's own notice carries no error: there is nothing to report about it.
    const { error } = event as Event & { readonly error?: unknown }
    if (error === null || error === undefined) return
    telemetry.recordError(error, { component: 'window', action: 'error' }, 'high')
  })
  target.addEventListener('unhandledrejection', (event) => {
    const { reason } = event as Event & { readonly reason?: unknown }
    telemetry.recordError(reason, { component: 'window', action: 'unhandledrejection' }, 'medium')
  })
  target.addEventListener('pagehide', () => telemetry.flush())
}

/** What a route's boundary caught: React reports it to nothing else. */
export const routeErrorRecorder =
  (telemetry: BrowserTelemetry) =>
  (error: unknown): void =>
    telemetry.recordError(error, { component: 'route', action: 'render' }, 'high')
