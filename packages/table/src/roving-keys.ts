/**
 * A row of like controls by keyboard (docs/v9/UX.md, Accessibility): the hand's cards, the reactions and the other
 * seats' plates are one tab stop each. The arrows move the focus along the row and round, Home and End go to its first and last; nothing happens until
 * one is pressed. The stop is the one with the focus, without one the chosen one, without that the first.
 */
import { useState, type KeyboardEvent } from 'react'

const STEP: Readonly<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowUp: -1,
  ArrowRight: 1,
  ArrowDown: 1,
}

/** The place the key leads to from `at` among `count`; `undefined` for a key the row leaves alone. */
function placeOf(key: string, at: number, count: number, rtl: boolean): number | undefined {
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  const step = STEP[key]
  if (step === undefined) return undefined
  const turned = rtl && (key === 'ArrowLeft' || key === 'ArrowRight') ? -step : step
  return (at + turned + count) % count
}

/** What each control of the row takes; the row's own box carries `data-roving`. */
export function useRovingKeys(keys: readonly string[], chosen: string | null) {
  const [focused, setFocused] = useState<string | null>(null)
  const stop = [focused, chosen].find((key) => key !== null && keys.includes(key)) ?? keys[0]
  return (key: string) => ({
    tabIndex: key === stop ? 0 : -1,
    'data-roving-item': true,
    onFocus: () => setFocused(key),
    onBlur: () => setFocused(null),
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const item = event.currentTarget
      const row = item.closest('[data-roving]')
      const items = [...(row?.querySelectorAll<HTMLElement>('[data-roving-item]') ?? [])]
      const rtl = getComputedStyle(item).direction === 'rtl'
      const next = placeOf(event.key, items.indexOf(item), items.length, rtl)
      if (next === undefined) return
      event.preventDefault()
      // A plate is a menu's trigger too, which would open on the arrow up or down.
      ;(event as { preventBaseUIHandler?: () => void }).preventBaseUIHandler?.()
      items[next]?.focus()
    },
  })
}
