import { Kbd } from 'basalt-ui/ui/kbd'
import { Popover, PopoverContent } from 'basalt-ui/ui/popover'
import type { RefObject } from 'react'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useAppEnv } from '../app-env.tsx'
import type { BarTipProps } from './bar-tip.tsx'

/** How long the pointer rests on a control before its tip shows. */
const OPEN_MS = 400
/** Long enough to cross the gap from the control to the tip. */
const CLOSE_MS = 100

/**
 * A Popover anchored to the box of `BarTip`. It shows on hover and on keyboard focus and ends at a press, at Escape or on
 * leaving. It listens on the box's own element, so the control's panel or menu, drawn elsewhere, is not the control.
 */
export function BarTipPanel(
  props: BarTipProps & { readonly anchor: RefObject<HTMLElement | null> },
) {
  const { timers } = useAppEnv().ports
  const { anchor } = props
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
  const later = (run: () => void, ms: number) => {
    cancel()
    pending.current = timers.setTimeout(run, ms)
  }
  useEffect(() => {
    const box = anchor.current
    if (box === null) return
    const stop = () => {
      if (pending.current !== null) timers.clearTimeout(pending.current)
      pending.current = null
    }
    const shut = () => {
      stop()
      setOpen(false)
    }
    const wait = (run: () => void, ms: number) => {
      stop()
      pending.current = timers.setTimeout(run, ms)
    }
    // Never over the control's own open panel or menu.
    const show = () => {
      stop()
      if (box.querySelector('[aria-expanded="true"]') === null) setOpen(true)
    }
    // After a press the focus that comes back from the control's panel or menu is no visit: it shows no tip until the
    // pointer moves onto the control again or Tab has left it.
    let used = false
    // A pointer that moves is a visit. One that merely finds itself over the control, as when a sheet over it closes,
    // is not, so this follows the movement and not `pointerenter`.
    let away = true
    const press = () => {
      used = true
      shut()
    }
    const listeners = new AbortController()
    const on = <K extends keyof HTMLElementEventMap>(
      type: K,
      listen: (event: HTMLElementEventMap[K]) => void,
    ) => box.addEventListener(type, listen, { signal: listeners.signal })
    on('pointermove', (event) => {
      // A finger has no hover: its press is the action.
      if (!away || event.pointerType === 'touch') return
      away = false
      used = false
      wait(show, OPEN_MS)
    })
    on('pointerleave', () => {
      away = true
      wait(shut, CLOSE_MS)
    })
    on('pointerdown', press)
    on('keydown', (event) => {
      // Tab: the tip is gone before the browser looks for the next control, or its focus guards take the focus.
      if (event.key === 'Tab') {
        used = false
        flushSync(shut)
      } else if (event.key === 'Enter' || event.key === ' ') press()
    })
    on('focusin', (event) => {
      if (!used && (event.target as Element).matches(':focus-visible')) show()
    })
    on('focusout', shut)
    return () => {
      stop()
      listeners.abort()
    }
  }, [anchor, timers])
  // Mounted only while it shows: a closed Popover keeps its focus guards until its exit has run.
  if (!open) return null
  return (
    <Popover open onOpenChange={(next) => (next ? undefined : close())} present="popup">
      <PopoverContent
        anchor={anchor}
        {...(props.side === undefined ? {} : { side: props.side })}
        aria-label={props.name}
        data-testid="bar-tip"
        initialFocus={false}
        finalFocus={false}
        className="w-auto max-w-64"
        onPointerEnter={cancel}
        onPointerLeave={() => later(close, CLOSE_MS)}
      >
        <div className="flex flex-col items-start gap-1">
          <p className="font-medium">{props.name}</p>
          <p className="text-muted-foreground">{props.line}</p>
          {props.shortcut === undefined ? null : <Kbd>{props.shortcut}</Kbd>}
        </div>
      </PopoverContent>
    </Popover>
  )
}
