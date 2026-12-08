import { type RefObject, useLayoutEffect, useState } from 'react'
import type { RoomLayout } from './room-context.tsx'

/** The widths of docs/v9/UX.md, Layout by size, measured on the room's container and never on the viewport. */
export const WIDE_PX = 1100
export const REGULAR_PX = 700
/** The widest a phone is on its side: up to here a landscape window no higher than 430 px keeps the phone's frame. */
export const SIDE_PX = 932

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
