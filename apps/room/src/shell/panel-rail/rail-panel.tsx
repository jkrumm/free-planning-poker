import { useLingui } from '@lingui/react/macro'
import { PanelHandle } from 'basalt-ui/core/panel'
import { MOTION_DURATION, MOTION_EASE_STANDARD, MOTION_SPRING } from 'basalt-ui/tokens'
import { Button } from 'basalt-ui/ui/button'
import { Card } from 'basalt-ui/ui/card'
import { ScrollArea } from 'basalt-ui/ui/scroll-area'
import { X } from 'lucide-react'
import { animate } from 'motion'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { type KeyboardEvent, type RefObject, useLayoutEffect, useRef } from 'react'
import { PeopleList } from '../people-rail.tsx'
import { useFeatures } from '../registry.ts'
import { SettingsSections } from '../sheets.tsx'
import { useReducedMotion } from './rail.tsx'

/** The narrowest a panel is dragged to (panel-store.ts clamps every width again). */
const PANEL_MIN = 320

/**
 * The open panel's content beside or over the table (docs/v9/UX.md, Layout by size): its title and close, the handle on
 * its inner edge, and the body, which cross-fades when another panel opens. The shell owns the box, its width and where
 * it docks (room-shell.tsx); this draws what is in it. Escape inside it gives focus back to the table.
 */
export function RailPanel(props: {
  readonly id: string
  /** The panel's name: its header and the name of its scrolling body. */
  readonly title: string
  /** The shell's box of the panel: the handle reads its width and its widest from it. */
  readonly box: RefObject<HTMLElement | null>
  readonly onClose: () => void
  /** A width while the handle moves, `null` once it is back at the default. */
  readonly onResize: (px: number | null) => void
  readonly onCommit: (px: number | null) => void
}) {
  const { t } = useLingui()
  const features = useFeatures()
  const reduced = useReducedMotion()
  const scroll = useRef<HTMLDivElement>(null)
  // Another panel's content starts at its top, not where the last one was scrolled to.
  const shown = useRef(props.id)
  useLayoutEffect(() => {
    if (shown.current === props.id) return
    shown.current = props.id
    if (scroll.current !== null) scroll.current.scrollTop = 0
  }, [props.id])
  const panel = features.find((feature) => feature.id === props.id)?.panel
  const { title } = props
  const back = (event: KeyboardEvent<HTMLDivElement>) => {
    // A control that used the key itself (a menu, a popup) has prevented its default: the key was its own.
    if (event.key !== 'Escape' || event.defaultPrevented) return
    if (!(event.target instanceof Node) || !event.currentTarget.contains(event.target)) return
    const room = event.currentTarget.closest('[data-testid="room"]')
    const target =
      room?.querySelector<HTMLElement>('[data-testid="table"]') ??
      room?.querySelector<HTMLElement>('main')
    target?.focus()
    // The key was the panel's: the room's own Escape (the countdown's cancel) does not hear it.
    event.preventDefault()
    event.stopPropagation()
  }
  const body =
    props.id === 'people' ? (
      // On a card, as every panel's content is: the dimmed rows of absent seats keep their contrast there.
      <Card>
        <div className="px-2 py-3">
          <PeopleList facts />
        </div>
      </Card>
    ) : props.id === 'settings' ? (
      <div data-testid="settings-sheet" className="flex flex-col gap-4">
        <SettingsSections />
      </div>
    ) : panel === undefined ? null : (
      <panel.Panel />
    )
  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- Escape bubbles from the controls inside; the box itself takes no input */}
      <div className="relative flex h-full flex-col" onKeyDown={back}>
        <PanelHandle
          panel={props.box}
          min={PANEL_MIN}
          label={t`Resize the panel`}
          onResize={props.onResize}
          onCommit={props.onCommit}
        />
        <div className="flex h-12 shrink-0 items-center gap-1 border-b border-border ps-4 pe-2">
          <span data-testid="panel-title" className="min-w-0 flex-1 text-sm font-semibold">
            {title}
          </span>
          <Button
            shape="icon"
            variant="ghost"
            aria-label={t`Close the panel`}
            data-testid="panel-close"
            onClick={props.onClose}
          >
            <X aria-hidden />
          </Button>
        </div>
        <div className="min-h-0 flex-1">
          {/* Unnamed: the panel's aside carries the name, and a named area that fits keeps its label without a role
              (upstream:5979). */}
          <ScrollArea ref={scroll} className="max-h-full">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={props.id}
                className="flex flex-col gap-4 p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduced ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0 }}
                transition={{ duration: MOTION_DURATION.fast, ease: MOTION_EASE_STANDARD }}
              >
                {body}
              </motion.div>
            </AnimatePresence>
          </ScrollArea>
        </div>
      </div>
    </MotionConfig>
  )
}

/**
 * Moves what an opening or a close moves, in one spring. The table is laid out once, at its final width, and moves there
 * from where it stood: half the panel's width, because the table centres in its box, so no frame lays out the ring of seats
 * again. The panel's box is laid out at its place with its content in it, and slides in from the rail, so the panel's edge
 * and the table's are the same edge all the way. Reduced motion moves nothing: the panel fades in. A room that grows or
 * shrinks past 1280 px, and a drag of the handle, move nothing.
 */
export function PanelSlide(props: {
  readonly table: RefObject<HTMLElement | null>
  readonly panel: RefObject<HTMLElement | null>
  /** The width the panel's box has beside or over the table. */
  readonly width: number
  readonly pushed: number
  /** The panel the person has open (the model's, whatever the width): only its change slides. */
  readonly open: string | null
}) {
  const reduced = useReducedMotion()
  const was = useRef({ pushed: props.pushed, open: props.open })
  // The running slide: a change that is no open or close (a switch of panel, a drag of the handle) lets it finish.
  const running = useRef<readonly { complete: () => void }[]>([])
  useLayoutEffect(() => {
    const finish = () => {
      for (const controls of running.current) controls.complete()
      running.current = []
    }
    return finish
  }, [])
  useLayoutEffect(() => {
    const before = was.current
    was.current = { pushed: props.pushed, open: props.open }
    // Only an open or a close; a switch between panels and a drag of the handle lay out at once.
    const toggled = (before.open === null) !== (props.open === null)
    if (!toggled || (reduced && props.open === null)) return
    for (const controls of running.current) controls.complete()
    const stops: { complete: () => void }[] = []
    const table = props.table.current
    if (table !== null && !reduced && (before.pushed === 0) !== (props.pushed === 0))
      stops.push(
        animate(table, { x: [(props.pushed - before.pushed) / 2, 0] }, MOTION_SPRING.standard),
      )
    // A close leaves no box to move: it is gone in the commit that closes it.
    const panel = props.panel.current
    if (panel !== null && props.open !== null)
      stops.push(
        reduced
          ? animate(
              panel,
              { opacity: [0, 1] },
              { duration: MOTION_DURATION.fast, ease: MOTION_EASE_STANDARD },
            )
          : animate(panel, { x: [props.width, 0] }, MOTION_SPRING.standard),
      )
    running.current = stops
  }, [props.pushed, props.open, props.width, props.table, props.panel, reduced])
  return null
}
