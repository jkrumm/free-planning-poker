/**
 * A browser extension's script runs in the page, so its uncaught errors reach
 * the page's handlers and would count as ours. One looping extension in one tab
 * is enough to trip the browser-error alert for hours.
 */

// `webkit-masked-url` is how Safari names an extension's script.
const EXTENSION_URL =
  /^(chrome-extension|moz-extension|safari-extension|safari-web-extension|webkit-masked-url):/;

// A stack frame's location in both formats (`at f (url:1:2)`, `f@url:1:2`).
const FRAME_LOCATION = /[a-z][a-z-]*:\/\/[^\s()@]*?:\d+:\d+/g;

/**
 * True only when every located frame belongs to an extension: an error with one
 * frame of ours in it, or with no location at all, is still reported.
 */
export function isExtensionError(error: unknown, filename?: string): boolean {
  const stack = (error as { stack?: unknown } | null | undefined)?.stack;
  const frames = typeof stack === 'string' ? stack.match(FRAME_LOCATION) : null;
  if (frames) return frames.every((frame) => EXTENSION_URL.test(frame));
  return !!filename && EXTENSION_URL.test(filename);
}

/**
 * Stops an extension's uncaught errors from reaching the telemetry SDK's window
 * listeners. Register it before the SDK starts: the listeners run in the order
 * they were added. The browser still prints the error to its console.
 */
export function ignoreExtensionErrors(
  target: Pick<EventTarget, 'addEventListener'>,
): void {
  target.addEventListener('unhandledrejection', (event) => {
    const { reason } = event as Event & { reason?: unknown };
    if (isExtensionError(reason)) event.stopImmediatePropagation();
  });
  target.addEventListener('error', (event) => {
    const { error, filename } = event as Event & {
      error?: unknown;
      filename?: string;
    };
    if (isExtensionError(error, filename)) event.stopImmediatePropagation();
  });
}
