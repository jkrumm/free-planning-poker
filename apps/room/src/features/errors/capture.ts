/**
 * Where the page's errors are captured, once each (docs/v9/ENGINEERING.md, Code patterns): the browser's global
 * handlers and the router's one catch hook. `main.tsx` installs both, so this module imports nothing of the room.
 */
import type { BrowserTelemetry } from '@fpp/telemetry/browser'

type Target = Pick<EventTarget, 'addEventListener'>

const EXTENSION_URL =
  /^(chrome-extension|moz-extension|safari-extension|safari-web-extension|webkit-masked-url):/
const FRAME_LINE = /^\s*at\s|@/
const FRAME_URL = /[a-z][a-z\d+.-]*:\/\/[^\s]+/

function isExtensionError(error: unknown, filename?: string): boolean {
  if (filename && !EXTENSION_URL.test(filename)) return false
  const stack = (error as { stack?: unknown } | null | undefined)?.stack
  const frames = typeof stack === 'string' ? stack.split('\n').filter((line) => line.trim()) : []
  if (frames[0] && !FRAME_LINE.test(frames[0])) frames.shift()
  if (frames.length > 0) {
    return frames.every((frame) => {
      const url = frame.match(FRAME_URL)?.[0]
      return url !== undefined && EXTENSION_URL.test(url)
    })
  }
  return !!filename && EXTENSION_URL.test(filename)
}

export function captureGlobalErrors(target: Target, telemetry: BrowserTelemetry): void {
  target.addEventListener('error', (event) => {
    // A script of another origin or a browser's own notice carries no error: there is nothing to report about it.
    const { error, filename } = event as Event & {
      readonly error?: unknown
      readonly filename?: string
    }
    if (error === null || error === undefined || isExtensionError(error, filename)) return
    telemetry.recordError(error, { component: 'window', action: 'error' }, 'high')
  })
  target.addEventListener('unhandledrejection', (event) => {
    const { reason } = event as Event & { readonly reason?: unknown }
    if (isExtensionError(reason)) return
    telemetry.recordError(reason, { component: 'window', action: 'unhandledrejection' }, 'medium')
  })
  target.addEventListener('pagehide', () => telemetry.flush())
}

/** What a route's boundary caught: React reports it to nothing else. */
export const routeErrorRecorder =
  (telemetry: BrowserTelemetry) =>
  (error: unknown): void =>
    telemetry.recordError(error, { component: 'route', action: 'render' }, 'high')
