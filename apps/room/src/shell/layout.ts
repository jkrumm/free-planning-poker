import { type RefObject, useLayoutEffect, useState } from 'react'
import type { RoomLayout } from './room-context.tsx'

/** The widths of docs/v9/UX.md, Layout by size, measured on the room's container and never on the viewport. */
const WIDE_PX = 1100
const REGULAR_PX = 700
/** The widest a phone is on its side: up to here a landscape window no higher than 430 px keeps the phone's frame. */
export const SIDE_PX = 932

/**
 * The round's column on the stage (docs/v9/evidence/room-layout.md): the round's bar over the result card. It is as wide
 * as the whole table's result column on a laptop, so the card holds four names beside a count without clipping one.
 */
export const COLUMN_PX = 360
/** The least width of the felt beside the round's column: nine seats still fit around a standing felt this wide. */
const FELT_MIN_PX = 304
const GAP_PX = 16
/**
 * The least width of the stage that holds the table column beside the round's column: the felt, the gap and the
 * column, which an iPad Mini upright has (680 px). A narrower stage (a window 700 to 767 px wide) stands the column
 * under the hand.
 */
export const BESIDE_PX = FELT_MIN_PX + GAP_PX + COLUMN_PX

/** Whether the round's column stands beside the table: measured on the stage, never the viewport; 0 is not measured. */
export const besideOf = (width: number): boolean => width === 0 || width >= BESIDE_PX

/** A box not measured yet (no layout engine, as in a component test) counts as wide: every panel inline. */
export const layoutOf = (width: number): RoomLayout =>
  width === 0 || width >= WIDE_PX ? 'wide' : width >= REGULAR_PX ? 'regular' : 'narrow'

export type BoxSize = { readonly width: number; readonly height: number }

/**
 * The size of an element, measured before the first paint and again whenever it changes, also when the ref's element
 * is drawn anew (a room switch, a phone turned wide): every render of the caller reads the ref again.
 */
export function useBoxSize(ref: RefObject<HTMLElement | null>): BoxSize {
  const [size, setSize] = useState<BoxSize>({ width: 0, height: 0 })
  const [element, setElement] = useState<HTMLElement | null>(null)
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- every render reads the ref; the same element is no new state, so nothing chains
  useLayoutEffect(() => setElement(ref.current))
  useLayoutEffect(() => {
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
  }, [element])
  return size
}
