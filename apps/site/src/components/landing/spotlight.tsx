/**
 * The bento's pointer light: the tile under the pointer gets the pointer's place as two custom properties, which its
 * border glow in home.module.css reads. The tiles are the island's children, static HTML; it hydrates on the first
 * pointer, focus or touch (client:interaction), so the light follows from the first move on a tile.
 */
import { createElement, type PointerEvent, type ReactNode } from 'react'

export function Spotlight({ children }: { readonly children?: ReactNode }) {
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const target = event.target
    if (!(target instanceof Element)) return
    const tile = target.closest('[data-tile]')
    if (!(tile instanceof HTMLElement)) return
    const box = tile.getBoundingClientRect()
    tile.style.setProperty('--x', `${Math.round(event.clientX - box.left)}px`)
    tile.style.setProperty('--y', `${Math.round(event.clientY - box.top)}px`)
  }
  // createElement, not JSX: the JSX runtime would become a chunk of its own, shared with the landing's islands.
  return createElement('div', { onPointerMove: follow }, children)
}
