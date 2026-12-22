import { useEffect, type RefObject } from 'react'

/**
 * Names the rail's strip of icons as a landmark, so a screen reader reaches it and no control of the page lies outside
 * one. basalt-ui's PanelRail draws the strip as a plain box and takes no role for it (upstream issue_9624, whose release
 * deletes this). It runs after every render: the rail draws its strip anew as the layout changes.
 */
export function useRailLandmark(frame: RefObject<HTMLElement | null>, name: string): void {
  useEffect(() => {
    const strip = frame.current?.querySelector('[data-slot="panel-rail-strip"]')
    strip?.setAttribute('role', 'navigation')
    strip?.setAttribute('aria-label', name)
  })
}
