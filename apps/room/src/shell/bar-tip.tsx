import type { ReactNode } from 'react'
import { useRef } from 'react'
import { deferred } from './deferred.tsx'

// Nothing of a tip is drawn with the first seat: how it opens and what it looks like are a chunk of its own.
const BarTipPanel = deferred(() => import('./bar-tip-panel.tsx'), 'BarTipPanel')

export type BarTipProps = {
  readonly name: string
  readonly line: string
  readonly shortcut?: string
  /** Which side of the control the tip opens on; below it by default, left of an icon at the screen's edge. */
  readonly side?: 'bottom' | 'left'
}

/**
 * The tip of a control in the bar: its name, one line of what it does and its key. The control keeps its own panel or
 * menu, and its `aria-label` is its name: the tip belongs to a box around the control, not to its trigger.
 */
export function BarTip({ children, ...tip }: BarTipProps & { readonly children: ReactNode }) {
  const anchor = useRef<HTMLSpanElement>(null)
  return (
    <span ref={anchor} className="flex">
      {children}
      <BarTipPanel anchor={anchor} {...tip} />
    </span>
  )
}
