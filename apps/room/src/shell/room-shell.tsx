import { INITIAL, type ClientStatus, type RoomClientState } from '@fpp/room-client'
import type { RoundId } from '@fpp/room-core/types'
import { ownSeat } from '@fpp/room-core/view'
import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useNavigate } from '@tanstack/react-router'
import { Alert } from 'basalt-ui/ui/alert'
import { PanelRail } from 'basalt-ui/page'
import { cn, vars } from 'basalt-ui/core/cn'
import { Button } from 'basalt-ui/ui/button'
import { Fragment, type ReactNode, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { useAppEnv } from '../app-env.tsx'
import { routeErrorRecorder } from '../features/errors/capture.ts'
import { unsentCard } from '../own-view.ts'
import { usePrefs } from '../prefs.ts'
import { useAnnouncer } from './announcer.tsx'
import { Help, RoomBar } from './bar.tsx'
import { deferred, prefetchDeferred, usePartFailure } from './deferred.tsx'
import { besideOf, COLUMN_PX, layoutOf, SIDE_PX, useBoxSize } from './layout.ts'
import { KickConfirm } from './kick-confirm.tsx'
import { PhoneFrame } from './phone-frame.tsx'
import { contributions, useFeatures } from './registry.ts'
import {
  type CommandGate,
  NO_FELT_STEPS,
  type NoticeAction,
  RoomContextProvider,
  type RoomContextValue,
} from './room-context.tsx'
import { RAIL_PANEL_IDS } from './rail-icons.ts'
import { OPEN_STATUSES, SHELL_SCREENS, UnsentBanner } from './status.tsx'
import { useRail } from './use-rail.tsx'
import { useRailLandmark } from './use-rail-landmark.ts'
import { useRoundBefore } from './use-round-before.ts'
import { useRoom } from './use-room.ts'
import place from './place.module.css'

// What lies over the table follows it: the sheets, and the command palette with its keys.
const RoomPalette = deferred(() => import('./palette.tsx'), 'RoomPalette')
const PanelSheet = deferred(() => import('./sheets.tsx'), 'PanelSheet')
const SettingsSheet = deferred(() => import('./sheets.tsx'), 'SettingsSheet')
const ToastHost = deferred(() => import('./toasts.ts'), 'ToastHost')

/** How long a passing notice, and a refusal while the room is live, stays over the table. */
const NOTICE_MS = 6_000

/** How long the way out waits for the room to answer a leave before it goes on: a dead connection never holds the page. */
const LEAVE_MS = 1_000

/** How long a switch keeps the last table, its leave included; after it the room says that it is connecting. */
const HOLD_MS = 300

/** The table a person is leaving for another room, as it was: it stands until the next one is there, or the hold is over. */
type Held = {
  readonly session: number
  readonly slug: string
  readonly state: RoomClientState
  /** The room the person goes to. */
  readonly to: string
  readonly over: boolean
}

/** What the live region says when the connection changes. */
const SAID = {
  connecting: msg`Connecting to the room…`,
  locked: msg`This room is locked.`,
  'changed-hands': msg`This address now leads to a different room than the one you remember.`,
  live: msg`Connected.`,
  reconnecting: msg`Connection lost. Reconnecting…`,
  draining: msg`The server is restarting. Reconnecting…`,
  'reload-required': msg`This page is out of date. Reload it to continue.`,
  kicked: msg`You were removed from the room.`,
  gone: msg`You have no seat in this room.`,
  'no-room': msg`There is no room at this address.`,
} as const

/**
 * The room's frame (docs/v9/UX.md, The room; Layout by size): one bar, the table across the whole width with the docked
 * strips under it, and from 700 px of the room's own width the panel rail on the right, one panel at a time, which pushes
 * the table from 1280 px and lies over it below. Under 700 px, and on a phone on its side, the room is the phone frame
 * (phone-frame.tsx), whose Room sheet and settings sheet open over it. Then the command palette and the live region. What is in it comes from the features
 * (`src/features/index.ts`); `children` is the route's content, the table.
 */
export function RoomShell(props: {
  readonly slug: string
  /** The password typed at the door (join.tsx), for this address alone. */
  readonly code?: string | undefined
  /** The room has answered, whatever it said: the join screen over it may go. */
  readonly onAnswer?: () => void
  /** The route's `?panel=`: the panel this visit opens with, until the person picks one. */
  readonly panel: string | null
  readonly children: ReactNode
}) {
  const { t, i18n } = useLingui()
  const features = useFeatures()
  const navigate = useNavigate()
  const current = useRoom(props.slug, props.code)
  const [held, setHeld] = useState<Held | null>(null)
  // The page has not moved on yet: the room it still reads is the one being left, and nothing goes to it any more.
  const departing = held !== null && current.session === held.session
  const switching = departing || (held !== null && current.state.status === 'connecting')
  if (held !== null && !switching) setHeld(null)
  // Until the next room has said something, everything below draws the last one, still and out of reach, and once the
  // hold is over a room that connects.
  const holding = switching && !held.over
  const room = holding
    ? { ...current, session: held.session, state: held.state }
    : departing
      ? { ...current, state: INITIAL }
      : current
  const slug = holding ? held.slug : departing ? held.to : props.slug
  const { state } = room
  const { view } = state
  const { status } = current.state
  // A leave the person sent and the room has not refused: its gone status is theirs, so no screen or announcement of it.
  const [leaving, setLeaving] = useState(false)
  const left = leaving && status === 'gone'
  const [prefs, setPrefs] = usePrefs()
  const frame = useRef<HTMLDivElement>(null)
  const { width: measured, height: frameHeight } = useBoxSize(frame)
  const env = useAppEnv()
  // The window answers before the box is measured again, as a phone turns: the box is never wider than the window.
  const windowWidth = useSyncExternalStore(env.watchSystem, env.windowWidth)
  const width = Math.min(measured, windowWidth)
  // A phone on its side is wider than 700 px and still a phone: the room's box has no height to ask, so the window does.
  const short = useSyncExternalStore(env.watchSystem, env.shortLandscape)
  const side = short && width > 0 && width <= SIDE_PX
  const layout = side ? 'narrow' : layoutOf(width)
  const rail = useRail({ view, deepLink: props.panel })
  useRailLandmark(frame, t`Panels`)
  // The rail stands wherever the room is no phone's; a box not measured yet counts as wide (layout.ts).
  const railed = layout !== 'narrow'
  // The stage's width, the main box less its padding: a notice lies over the table column, never over the round's
  // column beside it (table-stage.tsx).
  const main = useRef<HTMLElement>(null)
  const stageWidth = Math.max(0, useBoxSize(main).width - 32)
  const noticeEnd = stageWidth > 0 && besideOf(stageWidth) ? 16 + COLUMN_PX + 16 : 16
  // The session the refusal answers: a result that lands after a switch is not the new room's. `under`: the connection's
  // banner came after it and lies on top.
  const [notice, setNotice] = useState<{
    readonly kind: 'offline' | 'refused'
    /** The closed round a refused vote was for: revealed since, or started again by a reset. */
    readonly closed?: RoundId
    readonly session: number
    readonly under?: boolean
  } | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [panel, setPanel] = useState<string | null>(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  // What is not part of the first seat is mounted and fetched once the content is on screen (deferred.tsx).
  const [drawn, setDrawn] = useState(false)
  const [feltSteps, setFeltSteps] = useState(NO_FELT_STEPS)
  const before = useRoundBefore(view)
  // The head of the stage's round's column, where the docks stand (table-stage.tsx).
  const [roundColumn, setRoundColumn] = useState<HTMLElement | null>(null)
  const [keys, setKeys] = useState(false)
  const { announce, region } = useAnnouncer()
  const { timers } = env.ports
  const failure = usePartFailure()
  useEffect(() => {
    if (failure !== undefined) routeErrorRecorder(env.telemetry)(failure)
  }, [failure, env.telemetry])
  const gates = useRef(new Set<CommandGate>())
  // A new notice is a new object, so the same words said twice stay another full while.
  const [passing, setPassing] = useState<{
    readonly text: string
    readonly action: NoticeAction | undefined
  } | null>(null)
  // A switch to another room starts with none of the last room's notices, panels or sheets. The state above is not
  // drawn anew with the room, so it is reset here, as the render happens, before anything of the old room paints.
  const [sessionSeen, setSessionSeen] = useState(room.session)
  if (sessionSeen !== room.session) {
    setSessionSeen(room.session)
    setLeaving(false)
    setPassing(null)
    setNotice(null)
    setPanel(null)
    setSettingsOpen(false)
    setPaletteOpen(false)
  }
  // A welcome ends every refusal: what it said of the line is over, also where the room never read as lost.
  const { welcomedAt } = current.state
  const [welcomeSeen, setWelcomeSeen] = useState(welcomedAt)
  if (welcomeSeen !== welcomedAt) {
    setWelcomeSeen(welcomedAt)
    setNotice(null)
  }
  // One that comes while the room is live is read and goes; without a line it stays until the welcome.
  const refusalPasses = notice !== null && status === 'live'
  useEffect(() => {
    if (!refusalPasses) return
    const handle = timers.setTimeout(() => setNotice(null), NOTICE_MS)
    return () => timers.clearTimeout(handle)
  }, [notice, refusalPasses, timers])
  useEffect(() => {
    if (passing === null) return
    const handle = timers.setTimeout(() => setPassing(null), NOTICE_MS)
    return () => timers.clearTimeout(handle)
  }, [passing, timers])

  const { onAnswer } = props
  const answered = status !== 'connecting'
  useEffect(() => {
    if (answered) onAnswer?.()
    // Once per room: the join screen goes when the room first answers.
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- the callback is the route's and new with every render
  }, [answered])

  useEffect(() => {
    if (held === null || held.over) return
    const handle = timers.setTimeout(
      () => setHeld((last) => (last === null ? null : { ...last, over: true })),
      HOLD_MS,
    )
    return () => timers.clearTimeout(handle)
  }, [held, timers])

  const name = view?.room.name ?? ''
  const title = name.trim() === '' ? (view?.room.slug ?? slug) : name
  useEffect(() => {
    document.title = title
  }, [title])

  // A change of the connection is said once; the first status is the page itself and needs no announcement.
  const said = useRef<ClientStatus>(status)
  useEffect(() => {
    if (said.current === status) return
    said.current = status
    if (!left) announce(i18n._(SAID[status]))
  }, [status, left, announce, i18n])

  const send = async (command: Parameters<RoomContextValue['run']>[0]) => {
    const { session } = room
    const leave = command.type === 'seat.leave'
    if (leave) setLeaving(true)
    const result = await room.send(command)
    // A leave is the person's own choice: the room closes the socket without an ack, so `lost` is its answer. The page
    // goes to the room list at once, with neither a refusal nor the screen of a seat given up.
    if (leave && (result.ok || result.reason === 'lost')) {
      void navigate({ to: '/room', replace: true })
      return
    }
    setLeaving(false)
    if (result.ok) return setNotice(null)
    setNotice({
      kind: result.reason === 'offline' ? 'offline' : 'refused',
      ...(command.type === 'poker.vote' && result.reason === 'round_closed'
        ? { closed: command.payload.round }
        : {}),
      session,
    })
  }
  const run: RoomContextValue['run'] = async (command) => {
    if (holding || departing) return
    for (const gate of gates.current) if (gate(command, () => send(command))) return
    await send(command)
  }
  // Home and a switch to another room are deliberate leaves, as the People panel's button is: the others read "left", not
  // a seat held as lost. Another tab of this device that sits in the room keeps the seat, since a leave would end it there too.
  const go = (to: string | null, replace: boolean) =>
    void (to === null
      ? navigate({ to: '/room', replace })
      : navigate({ to: '/room/$slug', params: { slug: to }, replace }))
  const leaveFor =
    status === 'live' && view !== null && held === null
      ? async (to: string | null) => {
          // An old address of this room leads to the seat the person has.
          if (to !== null && room.serves(to)) return go(to, false)
          let gaveUp = false
          const bound = Promise.withResolvers<void>()
          const handle = timers.setTimeout(bound.resolve, to === null ? LEAVE_MS : HOLD_MS)
          const leave = async () => {
            if (await env.tabs.elsewhere(props.slug)) return
            setLeaving(true)
            const result = await room.send({ type: 'seat.leave', payload: {} })
            gaveUp = result.ok || result.reason === 'lost'
          }
          if (to !== null)
            setHeld({ session: room.session, slug: props.slug, state, to, over: false })
          await Promise.race([leave(), bound.promise])
          timers.clearTimeout(handle)
          go(to, gaveUp)
        }
      : null
  // What is drawn: the room's status, or the last room's while it is held.
  const drawnStatus = state.status
  const open = OPEN_STATUSES.has(drawnStatus) && view !== null
  // The rail's panels are a room's: while a status covers the table the settings are the sheet, and the other panels
  // wait for the room.
  const openSettings = () => (railed && open ? rail.show('settings') : setSettingsOpen(true))
  // A sheet (the settings, or a panel's below 700 px) ends when the rail takes over, so it never comes back on its own.
  const railOwns = railed && open
  const [owned, setOwned] = useState(railOwns)
  if (owned !== railOwns) {
    setOwned(railOwns)
    if (railOwns) {
      setSettingsOpen(false)
      setPanel(null)
    }
  }
  // A `?panel=` link opens its sheet on a phone, once and when the box is measured; from 700 px the rail reads it.
  const [linked, setLinked] = useState(false)
  if (!linked && open && width > 0) {
    setLinked(true)
    const link = railed || !RAIL_PANEL_IDS.includes(props.panel ?? '') ? null : props.panel
    if (link === 'settings') setSettingsOpen(true)
    else if (link !== null) setPanel(link)
  }
  const context: RoomContextValue = {
    slug,
    title,
    state,
    view,
    self: view === null ? undefined : ownSeat(view),
    roundBefore: before,
    room,
    run,
    leaveFor,
    addGate: (gate) => {
      gates.current.add(gate)
      return () => void gates.current.delete(gate)
    },
    showNotice: (text, action) => {
      setPassing({ text, action })
      announce(text)
    },
    prefs,
    setPrefs,
    announce,
    layout,
    feltSteps,
    setFeltSteps,
    setRoundColumn,
    openSettings,
    openPanel: (id) => {
      if (id === 'settings') return openSettings()
      if (!open) return
      if (railed) return rail.show(id)
      // The two segments of the phone's Room sheet that are no feature's panel.
      if (id === 'people' || id === 'result') return setPanel(id)
      if (features.some((feature) => feature.id === id && feature.panel !== undefined)) setPanel(id)
    },
    closePanel: () => {
      // Only the rail's own close is remembered: a sheet closed below 700 px leaves the wide panel as it was.
      if (railed && open) rail.close()
      setPanel(null)
      setSettingsOpen(false)
    },
    drawn,
    contentDrawn: () => {
      setDrawn(true)
      prefetchDeferred()
    },
  }

  const Screen =
    left || holding
      ? undefined
      : (features.find((feature) => feature.screens?.[drawnStatus] !== undefined)?.screens?.[
          drawnStatus
        ] ?? SHELL_SCREENS[drawnStatus])
  // Over an open table a status is a banner, and a vote that waits has one before the status says why.
  const waiting = view !== null && unsentCard(view, state.ownVote) !== null
  const Banner = !open ? undefined : (Screen ?? (waiting ? UnsentBanner : undefined))
  const bannered = Banner !== undefined
  const [banneredSeen, setBanneredSeen] = useState(bannered)
  if (banneredSeen !== bannered) {
    setBanneredSeen(bannered)
    if (bannered && notice !== null) setNotice({ ...notice, under: true })
  }
  const panels = contributions(features, (feature) => feature.panel)
  const docks = contributions(features, (feature) => feature.dock)
  const dockList = docks.map(({ feature, Dock }) => <Dock key={feature} />)
  // The feedback form, which no rail icon opens and no segment holds, is behind the help button.
  const links = open
    ? panels.map((item) => ({ feature: item.feature, title: i18n._(item.title) }))
    : []
  const feedback = links.find((link) => link.feature === 'feedback') ?? null
  // Escape in the panel gives the focus back to the table and leaves the panel open.
  const focusTable = () => {
    const room = frame.current
    const target =
      room?.querySelector<HTMLElement>('[data-testid="table"]') ??
      room?.querySelector<HTMLElement>('main')
    target?.focus()
  }

  const phone = layout === 'narrow' && open
  // What the room says in passing: a poke lies over the table's top margin, on a phone over the felt under the strip, where it moves
  // nothing. The tint of an alert is see-through, so each paints the page behind it.
  const passingNotice =
    passing === null ? null : (
      <Alert tone="info" data-testid="room-notice">
        {passing.action === undefined ? (
          passing.text
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            {passing.text}
            <Button
              size="sm"
              data-testid="notice-action"
              onClick={() => {
                setPassing(null)
                passing.action?.run()
              }}
            >
              {passing.action.label}
            </Button>
          </div>
        )}
      </Alert>
    )
  const banner =
    Banner === undefined ? null : (
      <div key="banner" data-testid="connection-slot">
        <Banner />
      </div>
    )
  // The room keeps a revealed round and drops one a reset threw away: only the first has shown its cards.
  const late =
    notice?.closed !== undefined &&
    view?.activity.rounds.some(({ id, state }) => id === notice.closed && state === 'revealed')
  const refusal =
    notice === null || notice.session !== room.session ? null : (
      <div key="refusal">
        <Alert tone="warn" data-testid="notice">
          {late
            ? t`The cards were revealed before your vote arrived.`
            : notice.kind === 'offline'
              ? t`You are offline. Try again when the connection is back.`
              : t`That did not go through. Try again, or reload the page.`}
        </Alert>
      </div>
    )
  // The one slot over the table, on a phone and beside the rail alike: the newer of the two on top, then what passes.
  const slot = (
    <>
      {notice?.under === true ? [banner, refusal] : [refusal, banner]}
      {passingNotice}
    </>
  )
  // What only a reload mends stays above the table.
  const partFailed =
    failure === undefined ? null : (
      <Alert tone="warn" title={t`Part of the room did not load`} data-testid="part-failed">
        <div className="flex flex-col items-start gap-3">
          <p>{t`Check your connection and reload the page.`}</p>
          <Button variant="secondary" data-testid="part-reload" onClick={env.reload}>
            {t`Reload page`}
          </Button>
        </div>
      </Alert>
    )

  return (
    <RoomContextProvider value={context}>
      <div
        ref={frame}
        data-testid="room"
        data-layout={layout}
        data-keys={keys ? 'ready' : undefined}
        data-held={switching ? (holding ? 'table' : 'over') : undefined}
        inert={holding || departing}
        // The phone frame clips: a part still measured for the screen before a turn would widen a mobile browser's
        // viewport, which the layout reads.
        className={cn('flex flex-col bg-background', phone ? 'h-dvh overflow-hidden' : 'min-h-dvh')}
      >
        {/* A switch to another room draws everything anew, so nothing a feature holds of the last room stays. The
            measured box above is not drawn anew: its size is watched once. */}
        <Fragment key={room.session}>
          {phone ? (
            <PhoneFrame
              title={title}
              side={side}
              notices={
                <>
                  {slot}
                  {partFailed}
                </>
              }
              help={
                <Help
                  feedback={feedback}
                  onOpenPanel={context.openPanel}
                  onOpenPalette={() => setPaletteOpen(true)}
                />
              }
            >
              {props.children}
            </PhoneFrame>
          ) : (
            // basalt-ui's rail frames the room from 700 px: the bar stays at the top of the window, the open panel is the
            // window less the bar, and an open room alone has icons. Below that it draws nothing but the bar and the page.
            <PanelRail
              aria-label={t`Panels`}
              state={rail.state}
              panels={railed && open ? rail.panels : []}
              // A rail with nothing in it would push a status screen off the middle.
              present={railed && open ? 'popup' : 'sheet'}
              onEscape={focusTable}
              header={
                <RoomBar
                  narrow={!railed}
                  settings={!railed || !open}
                  feedback={feedback}
                  onOpenPanel={context.openPanel}
                  onOpenPalette={() => setPaletteOpen(true)}
                />
              }
            >
              <main ref={main} className="relative flex min-w-0 flex-1 flex-col gap-4 p-4">
                {partFailed}
                {/* The notices lie over the felt's top margin: nothing moves when they come or go. The alerts' tint is
                      see-through, so each paints the page behind it. */}
                <div
                  data-testid="notices"
                  className="pointer-events-none absolute start-4 end-(--notice-end) top-2 z-sticky flex flex-col gap-2 *:pointer-events-auto *:rounded-inset *:bg-background"
                  style={vars({ '--notice-end': `${noticeEnd}px` })}
                >
                  {slot}
                </div>
                {open ? (
                  <>
                    <div className={place.arrive}>{props.children}</div>
                    {/* The docks stand at the head of the stage's round's column, over the result card; with no
                          stage on the page, after it. */}
                    {roundColumn === null ? dockList : createPortal(dockList, roundColumn)}
                  </>
                ) : (
                  // The screen's table stands where the join screen's does, so neither jumps as one follows the other.
                  <div
                    className={cn('flex min-h-96 flex-1 justify-center', railed ? 'pt-20' : 'pt-6')}
                  >
                    {/* A box of its own keeps the screen's card as tall as its words: beside the rail the stage has a
                      height, and basalt's only-child card would fill it. */}
                    <div className="flex w-full justify-center">
                      {Screen === undefined ? null : <Screen />}
                    </div>
                  </div>
                )}
              </main>
            </PanelRail>
          )}
          {drawn || panel !== null ? (
            <PanelSheet
              feature={open && !railed ? panel : null}
              onClose={() => setPanel(null)}
              layout={layout}
              room={title}
              height={frameHeight}
            />
          ) : null}
          {drawn || settingsOpen ? (
            <SettingsSheet
              open={settingsOpen && !(railed && open)}
              onClose={() => setSettingsOpen(false)}
              layout={layout}
            />
          ) : null}
          {drawn || paletteOpen ? (
            <RoomPalette
              room={context}
              open={paletteOpen}
              onOpenChange={setPaletteOpen}
              onBound={() => setKeys(true)}
            />
          ) : null}
          <KickConfirm />
          {region}
          {drawn ? <ToastHost /> : null}
          {features.map(({ id, observer: Observer }) =>
            Observer === undefined ? null : <Observer key={id} />,
          )}
        </Fragment>
      </div>
    </RoomContextProvider>
  )
}
