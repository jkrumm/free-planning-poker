/**
 * Where the page's errors are captured, once each (docs/v9/ENGINEERING.md, Code patterns): the browser's global
 * handlers and the router's one catch hook. `main.tsx` installs both, so this module imports nothing of the room.
 */
import { reportGlobal, type BrowserTelemetry } from '@fpp/telemetry/reporter'

type Target = Pick<EventTarget, 'addEventListener'>

export function captureGlobalErrors(target: Target, telemetry: BrowserTelemetry): void {
  const report = (event: Event) => reportGlobal(event, telemetry)
  target.addEventListener('error', report)
  target.addEventListener('unhandledrejection', report)
  target.addEventListener('pagehide', () => telemetry.flush())
}

/** What a route's boundary caught: React reports it to nothing else. */
export const routeErrorRecorder =
  (telemetry: BrowserTelemetry) =>
  (error: unknown): void =>
    telemetry.recordError(error, { component: 'route', action: 'render' }, 'high')
