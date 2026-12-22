import { seatStatus } from '@fpp/room-core/view'
import { useLingui } from '@lingui/react/macro'
import { BarTitle } from 'basalt-ui/page'
import { cn } from 'basalt-ui/core/cn'
import { Button } from 'basalt-ui/ui/button'
import { ScrollArea } from 'basalt-ui/ui/scroll-area'
import { Status } from 'basalt-ui/ui/status'
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from 'basalt-ui/ui/menu'
import { EllipsisVertical, Settings, Users } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { tableView } from '../own-view.ts'
import { HomeButton, Slot } from './bar.tsx'
import { deferred } from './deferred.tsx'
import { useBoxSize } from './layout.ts'
import { phoneDocks, useFeatures } from './registry.ts'
import { DockSlotProvider, useRoomContext } from './room-context.tsx'
import { TONE, WORD } from './status.tsx'
import styles from './phone-frame.module.css'
import place from './place.module.css'

// The Room sheet's segments in the dock's menu are a part of their own, with the sheets (deferred.tsx).
const PhoneSegments = deferred(() => import('./phone-segments.tsx'), 'PhoneSegments')

/**
 * The room below 700 px of its width, and on a phone held on its side (docs/v9/UX.md, Layout by size): a 48 px bar, the
 * dock's 40 px strip, the table's felt in a box of its own, and a bottom dock under the thumb with the hand and an action
 * bar (people, the next step, the rest). Nothing here moves with the round, and the page itself never scrolls. On its
 * side the dock is a column at the right. `notices` lie over the felt's top, so the table never moves for them and the
 * strip still says how many have voted.
 */
export function PhoneFrame(props: {
  readonly title: string
  /** A phone on its side. */
  readonly side: boolean
  readonly notices: ReactNode
  /** The bar's help button. */
  readonly help: ReactNode
  /** The route's content: the table, whose felt fills the box and whose hand goes to the dock. */
  readonly children: ReactNode
}) {
  const { t } = useLingui()
  const features = useFeatures()
  const docks = phoneDocks(features)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const controls = useRef<HTMLDivElement>(null)
  const { height } = useBoxSize(controls)
  // basalt-ui lifts its toasts over a bottom bar by this variable, which its own shell sets the same way: a notice
  // never lies on the hand or the next step. On its side the dock is a column, not a bar.
  const { side } = props
  useEffect(() => {
    if (side) return
    const root = controls.current?.ownerDocument.documentElement
    root?.style.setProperty('--basalt-phone-bar-h', `${height}px`)
    return () => void root?.style.removeProperty('--basalt-phone-bar-h')
  }, [height, side])
  return (
    <div className={cn('flex h-dvh', place.arrive, props.side ? 'flex-row' : 'flex-col')}>
      <div
        className={cn('relative flex min-h-0 min-w-0 flex-1 flex-col', props.side && styles.inset)}
      >
        <PhoneBar title={props.title} help={props.help} />
        {docks.map(({ feature, Strip }) => (
          <Strip key={feature} />
        ))}
        <main data-testid="phone-felt" className="relative min-h-0 flex-1">
          <DockSlotProvider value={slot}>{props.children}</DockSlotProvider>
        </main>
        <div
          data-testid="notices"
          className={cn(
            'pointer-events-none absolute inset-x-2 top-24 z-sticky flex flex-col gap-2 *:pointer-events-auto *:rounded-inset *:bg-background',
            props.side && styles.inset,
          )}
        >
          {props.notices}
        </div>
      </div>
      {/* A landmark of its own: the hand and the next step lie outside the felt's `main`. */}
      <section
        aria-label={t`Your controls`}
        data-testid="phone-dock"
        // Larger controls under a thumb, in the room's own token steps.
        data-density="comfortable"
        className={cn(
          'flex shrink-0 flex-col overflow-hidden border-border bg-background',
          styles.dock,
          props.side ? cn('justify-end border-s', styles.side) : 'border-t',
        )}
      >
        <div ref={controls} className="flex min-h-0 flex-col">
          {/* On its side a long deck on a low screen is taller than the column: the hand scrolls, the action bar stays.
              Upright the dock is as tall as the hand, and a scroll region would only take width from it. */}
          {side ? (
            <div className="flex min-h-0 flex-col">
              <ScrollArea className="max-h-full overscroll-contain">
                <div ref={setSlot} />
              </ScrollArea>
            </div>
          ) : (
            <div ref={setSlot} />
          )}
          <ActionBar side={props.side} />
        </div>
      </section>
    </div>
  )
}

/** The connection in the phone's bar: a dot whose name is the status word. */
function StatusDot() {
  const { i18n } = useLingui()
  const { status } = useRoomContext().state
  const word = i18n._(WORD[status])
  return (
    <output data-testid="status" data-status={status} aria-label={word} className="flex shrink-0">
      <Status tone={TONE[status]}>{''}</Status>
      <span className="sr-only">{word}</span>
    </output>
  )
}

/** The way home, the room's name on one line, Invite, the connection and help. */
function PhoneBar(props: { readonly title: string; readonly help: ReactNode }) {
  return (
    <header
      data-testid="phone-bar"
      className="flex h-12 shrink-0 items-center gap-4 border-b border-border px-3"
    >
      <HomeButton />
      {/* The whole name stands over the people in their sheet. */}
      <BarTitle title={props.title} className="min-w-0 flex-1 truncate text-nowrap" />
      <Slot slot="invite" />
      <StatusDot />
      {props.help}
    </header>
  )
}

/**
 * Who is here, the next step, and the rest behind one menu. In the narrow column of a phone on its side the next step
 * takes the line under the other two, so its words are never cut.
 */
function ActionBar(props: { readonly side: boolean }) {
  const { t } = useLingui()
  const { view, state, openPanel, openSettings } = useRoomContext()
  const features = useFeatures()
  const docks = phoneDocks(features)
  if (view === null) return null
  const shown = tableView(view, state.ownVote)
  const seats = shown.seats.filter((seat) => seat.presence !== 'gone')
  const seated = seats.length
  const present = seats.filter((seat) => seatStatus(shown, seat).absent === null).length
  return (
    <div
      className={cn(
        // One rhythm along the bar: the screen's edge and each gap are 12 px (the gap was 16 against an edge of 12).
        'flex shrink-0 items-center gap-x-3 px-3',
        props.side ? 'flex-wrap justify-between gap-y-2 py-2' : 'h-15',
      )}
    >
      <Button
        data-testid="phone-people"
        data-present={present}
        data-seated={seated}
        aria-label={t`People: ${present}/${seated}`}
        aria-haspopup="dialog"
        onClick={() => openPanel('people')}
      >
        <Users aria-hidden className="size-icon" />
        <span className="tabular-nums">{t`${present}/${seated}`}</span>
      </Button>
      <div className={cn('flex min-w-0', props.side ? 'order-last basis-full' : 'flex-1')}>
        {docks.map(({ feature, Primary }) => (
          <Primary key={feature} />
        ))}
      </div>
      <Menu>
        <MenuTrigger render={<Button shape="icon" aria-label={t`More`} data-testid="phone-more" />}>
          <EllipsisVertical aria-hidden />
        </MenuTrigger>
        <MenuContent>
          {docks.map(({ feature, More }) => (
            <More key={feature} />
          ))}
          <MenuSeparator />
          <PhoneSegments />
          <MenuSeparator />
          <MenuItem data-testid="open-settings" className="justify-start" onClick={openSettings}>
            <Settings aria-hidden />
            {t`Settings`}
          </MenuItem>
        </MenuContent>
      </Menu>
    </div>
  )
}
