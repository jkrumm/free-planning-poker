/**
 * Where the page's errors are captured, once each (docs/v9/ENGINEERING.md, Code patterns): the browser's global
 * handlers and the router's one catch hook. `main.tsx` installs both, so this module imports nothing of the room.
 */
import type { BrowserTelemetry } from '@fpp/telemetry/browser'

type Target = Pick<EventTarget, 'addEventListener'>

// `webkit-masked-url` is how Safari names an extension's script.
const EXTENSION_URL =
  /(chrome-extension|moz-extension|safari-extension|safari-web-extension|webkit-masked-url):\/\//
// A line that ends in a line and column is a frame, in V8's, Gecko's and WebKit's format alike. A message line is not.
const LOCATED_FRAME = /:\d+:\d+\)?\s*$/

/**
 * A visitor's extension runs in the page, so its failures reach these handlers. True only when every located frame is
 * an extension's: one frame of ours, or no location at all, is still recorded.
 */
function fromExtension(error: unknown, filename = ''): boolean {
  const stack = (error as { readonly stack?: unknown } | null | undefined)?.stack
  const frames =
    typeof stack === 'string' ? stack.split('\n').filter((line) => LOCATED_FRAME.test(line)) : []
  return frames.length > 0
    ? frames.every((frame) => EXTENSION_URL.test(frame))
    : EXTENSION_URL.test(filename)
}

export function captureGlobalErrors(target: Target, telemetry: BrowserTelemetry): void {
  target.addEventListener('error', (event) => {
    // A script of another origin or a browser's own notice carries no error: there is nothing to report about it.
    const { error, filename } = event as Event & {
      readonly error?: unknown
      readonly filename?: string
    }
    if (error === null || error === undefined || fromExtension(error, filename)) return
    telemetry.recordError(error, { component: 'window', action: 'error' }, 'high')
  })
  target.addEventListener('unhandledrejection', (event) => {
    const { reason } = event as Event & { readonly reason?: unknown }
    if (fromExtension(reason)) return
    telemetry.recordError(reason, { component: 'window', action: 'unhandledrejection' }, 'medium')
  })
  target.addEventListener('pagehide', () => telemetry.flush())
}

/** What a route's boundary caught: React reports it to nothing else. */
export const routeErrorRecorder =
  (telemetry: BrowserTelemetry) =>
  (error: unknown): void =>
    telemetry.recordError(error, { component: 'route', action: 'render' }, 'high')
