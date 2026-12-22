/**
 * The hand by keyboard (docs/v9/UX.md, Accessibility): one tab stop for all its cards. The arrows move the focus from
 * card to card and round, Home and End go to the first and the last; nothing is voted until a card is pressed. The stop
 * is the card with the focus, without one the person's own card, without that the first.
 */
import { useState, type KeyboardEvent } from 'react'

const STEP: Readonly<Record<string, number>> = {
  ArrowLeft: -1,
  ArrowUp: -1,
  ArrowRight: 1,
  ArrowDown: 1,
}

/** The place the key leads to from `at` among `count` cards; `undefined` for a key the hand leaves alone. */
function placeOf(key: string, at: number, count: number, rtl: boolean): number | undefined {
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  const step = STEP[key]
  if (step === undefined) return undefined
  const turned = rtl && (key === 'ArrowLeft' || key === 'ArrowRight') ? -step : step
  return (at + turned + count) % count
}

export function useHandKeys(labels: readonly string[], selected: string | null) {
  const [focused, setFocused] = useState<string | null>(null)
  const stop = [focused, selected].find((label) => label !== null && labels.includes(label))
  const stopAt = stop ?? labels[0]
  return (label: string) => ({
    tabIndex: label === stopAt ? 0 : -1,
    onFocus: () => setFocused(label),
    onBlur: () => setFocused(null),
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const card = event.currentTarget
      const cards = [
        ...(card.closest('fieldset')?.querySelectorAll<HTMLElement>('[data-testid="card"]') ?? []),
      ]
      const rtl = getComputedStyle(card).direction === 'rtl'
      const next = placeOf(event.key, cards.indexOf(card), cards.length, rtl)
      if (next === undefined) return
      event.preventDefault()
      cards[next]?.focus()
    },
  })
}
