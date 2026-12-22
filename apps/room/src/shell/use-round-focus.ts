import { useEffect } from 'react'
import { useAppEnv } from '../app-env.tsx'

/** Long enough for a dialog or menu to hand the focus back to what opened it. */
const SETTLE_MS = 50

/** What follows a control that left, first match first: a card to vote, the first to decide on, the next topic. */
const SUCCESSORS = [
  '[data-testid="card"]',
  '[data-testid="decide"] button',
  '[data-testid="next-topic"], [data-testid="centre-next"]',
]

/** The table's own box, once the table is drawn in it. */
const TABLE = '[data-testid="table"]:has(section)'

const successor = () =>
  SUCCESSORS.map((selector) => document.querySelector<HTMLElement>(selector)).find(
    (found) => found !== null,
  ) ?? document.querySelector<HTMLElement>(TABLE)

/**
 * Focus follows the round (docs/v9/UX.md, Accessibility): when the control that has the focus leaves the page, the
 * focus goes to its successor instead of the page's body. A held Enter does not press it.
 */
export function useRoundFocus() {
  const { timers } = useAppEnv().ports
  useEffect(() => {
    const focused = () => (document.activeElement === document.body ? null : document.activeElement)
    let last: Element | null = focused()
    /** The focused control left and its successor is not there yet. */
    let lost = false
    let moved: Element | null = null
    let waiting: unknown = null
    const move = () => {
      waiting = null
      if (!lost || focused()?.isConnected === true) return
      const next = successor()
      if (next === null) return
      next.focus()
      moved = next
      lost = false
    }
    const observer = new MutationObserver(() => {
      if (last !== null && !last.isConnected) {
        last = null
        lost = true
      }
      if (lost && waiting === null) waiting = timers.setTimeout(move, SETTLE_MS)
    })
    const focusin = (event: FocusEvent) => {
      last = event.target as Element
      lost = false
    }
    // A press elsewhere is the person leaving the control: nothing follows it any more.
    const pointerdown = () => {
      last = null
      lost = false
    }
    const keydown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || !event.repeat) return
      if (!lost && event.target !== moved) return
      event.preventDefault()
      event.stopPropagation()
    }
    observer.observe(document.body, { childList: true, subtree: true })
    document.addEventListener('focusin', focusin, true)
    document.addEventListener('pointerdown', pointerdown, true)
    document.addEventListener('keydown', keydown, true)
    return () => {
      observer.disconnect()
      document.removeEventListener('focusin', focusin, true)
      document.removeEventListener('pointerdown', pointerdown, true)
      document.removeEventListener('keydown', keydown, true)
      if (waiting !== null) timers.clearTimeout(waiting)
    }
  }, [timers])
}
