/**
 * A DOM for one test file. It registers when it is first imported, and a test file imports it before anything that
 * imports React: react-dom decides what the page supports (`input` events among them) at the moment it loads, so a
 * DOM that arrives later is a DOM it never sees. The file unregisters in `afterAll`, so other tests keep Bun's own
 * `fetch`, `WebSocket` and timers.
 *
 * Unregistering leaves the window open. A plain `bun test` runs the files in one process, where modules loaded by the first
 * file keep what they took from its window: closing it hung a router navigation of the next one.
 */
import { GlobalRegistrator } from '@happy-dom/global-registrator'
import { jest } from 'bun:test'
import { installDomShims } from 'basalt-ui/testing'

export function registerDom(): void {
  if (!GlobalRegistrator.isRegistered) GlobalRegistrator.register({ url: 'http://test.example/' })
  // What a basalt-ui part needs of a DOM that happy-dom lacks (ResizeObserver, matchMedia, PointerEvent), and a one-line print of a DOM value in a failed matcher; idempotent.
  installDomShims()
  ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
}

/**
 * `jest.useFakeTimers()` with the same clock on every Bun: the timers are faked and the animation frames are not.
 * Bun 1.4 fakes the timers under happy-dom's `setTimeout` and leaves `requestAnimationFrame` (happy-dom's, on a real
 * `setImmediate`) alone; Bun 1.5 replaces the globals `requestAnimationFrame` and `cancelAnimationFrame` too, so
 * every frame Base UI waits on (a popover's open, a tooltip's exit) then waits for `advanceTimersByTime`, and a tip
 * that closed is still in the document. `jest.useRealTimers()` ends it as before.
 */
export function useFakeTimers(): void {
  const { requestAnimationFrame, cancelAnimationFrame } = globalThis
  jest.useFakeTimers()
  Object.assign(globalThis, { requestAnimationFrame, cancelAnimationFrame })
}

export const unregisterDom = (): Promise<void> => {
  // The registrator closes whatever `happyDOM` holds when it unregisters.
  Object.defineProperty(globalThis, 'happyDOM', { configurable: true, value: undefined })
  return GlobalRegistrator.unregister()
}

registerDom()
