import { type RefObject, useLayoutEffect, useState } from 'react'
import type { RoomLayout } from './room-context.tsx'

/** The widths of docs/v9/UX.md, Layout by size, measured on the room's container and never on the viewport. */
export const WIDE_PX = 1100
export const REGULAR_PX = 700
/** The widest a phone is on its side: up to here a landscape window no higher than 430 px keeps the phone's frame. */
export const SIDE_PX = 932

/** Where the table's own wide layout starts, in the table's own box (packages/table, layout.ts): the result then has a column of its own. */
export const TABLE_WIDE_PX = 1100
/**
 * The least width of the table's box that holds the standing felt (a 360 px phone's oval, 440 px with its seats) and the
 * result card, 340 px, in a column beside it. From here to where the table's wide layout starts the stage is the felt
 * with its hand and the result as its neighbour: a tablet on its side (shell/side-table.tsx).
 */
export const ASIDE_PX = 800

/** Whether the table's box is one the result stands beside: measured on the box, never the viewport; 0 is not measured. */
export const asideOf = (width: number): boolean => width >= ASIDE_PX && width < TABLE_WIDE_PX

/** A box not measured yet (no layout engine, as in a component test) counts as wide: every panel inline. */
export const layoutOf = (width: number): RoomLayout =>
  width === 0 || width >= WIDE_PX ? 'wide' : width >= REGULAR_PX ? 'regular' : 'narrow'

export type BoxSize = { readonly width: number; readonly height: number }

/** The size of an element, measured before the first paint and again whenever it changes. */
export function useBoxSize(ref: RefObject<HTMLElement | null>): BoxSize {
  const [size, setSize] = useState<BoxSize>({ width: 0, height: 0 })
  useLayoutEffect(() => {
    const element = ref.current
    if (element === null || typeof ResizeObserver === 'undefined') return
    const measure = () => {
      const box = element.getBoundingClientRect()
      const width = Math.round(box.width)
      const height = Math.round(box.height)
      setSize((was) => (was.width === width && was.height === height ? was : { width, height }))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return size
}
