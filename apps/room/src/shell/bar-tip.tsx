import { Kbd } from 'basalt-ui/ui/kbd'
import { Popover, PopoverContent } from 'basalt-ui/ui/popover'
import type { FocusEvent, KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useAppEnv } from '../app-env.tsx'

/** How long the pointer rests on a control before its tip shows. */
const OPEN_MS = 400
/** Long enough to cross the gap from the control to the tip. */
const CLOSE_MS = 100

/** A part of the control's own React tree that is drawn elsewhere (its panel or menu) is not the control. */
const own = (event: { readonly currentTarget: Node; readonly target: EventTarget }) =>
  event.currentTarget.contains(event.target as Node)

/**
 * The tip of a control in the bar: its name, one line of what it does and its key. It shows on hover and on keyboard
 * focus and ends at a press, at Escape or on leaving. The control keeps its own panel or menu, and its `aria-label` is
 * its name: the tip is a Popover anchored to a box around the control, not that control's trigger.
 */
export function BarTip(props: {
  readonly name: string
  readonly line: string
  readonly shortcut?: string
  readonly children: ReactNode
}) {
  const { timers } = useAppEnv().ports
  const anchor = useRef<HTMLSpanElement>(null)
  const pending = useRef<unknown>(null)
  const [open, setOpen] = useState(false)
  const cancel = () => {
    if (pending.current !== null) timers.clearTimeout(pending.current)
    pending.current = null
  }
  const close = () => {
    cancel()
    setOpen(false)
  }
  // Never over the control's own open panel or menu.
  const show = () => {
    cancel()
    if (anchor.current?.querySelector('[aria-expanded="true"]') === null) setOpen(true)
  }
  const later = (run: () => void, ms: number) => {
    cancel()
    pending.current = timers.setTimeout(run, ms)
  }
  useEffect(
    () => () => {
      if (pending.current !== null) timers.clearTimeout(pending.current)
    },
    [timers],
  )
  return (
    <span
      ref={anchor}
      role="presentation"
      className="flex"
      onPointerEnter={(event: PointerEvent) => {
        // A finger has no hover: its press is the action.
        if (event.pointerType !== 'touch') later(show, OPEN_MS)
      }}
      onPointerLeave={() => later(close, CLOSE_MS)}
      onPointerDown={close}
      onKeyDown={(event: KeyboardEvent) => {
        // Tab: the tip is gone before the browser looks for the next control, or its focus guards take the focus.
        if (event.key === 'Tab') flushSync(close)
        else if (event.key === 'Enter' || event.key === ' ') close()
      }}
      onFocus={(event: FocusEvent) => {
        if (own(event) && event.target.matches(':focus-visible')) show()
      }}
      onBlur={close}
    >
      {props.children}
      {/* Mounted only while it shows: a closed Popover keeps its focus guards until its exit has run. */}
      {open ? (
        <Popover open={open} onOpenChange={(next) => (next ? undefined : close())} present="popup">
          <PopoverContent
            anchor={anchor}
            aria-label={props.name}
            data-testid="bar-tip"
            initialFocus={false}
            finalFocus={false}
            className="w-auto max-w-64"
          >
            <div className="flex flex-col items-start gap-1">
              <p className="font-medium">{props.name}</p>
              <p className="text-muted-foreground">{props.line}</p>
              {props.shortcut === undefined ? null : <Kbd>{props.shortcut}</Kbd>}
            </div>
          </PopoverContent>
        </Popover>
      ) : null}
    </span>
  )
}
