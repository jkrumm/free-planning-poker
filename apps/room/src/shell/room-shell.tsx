import type { ClientStatus } from '@fpp/room-client'
import { ownSeat } from '@fpp/room-core/view'
import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useNavigate } from '@tanstack/react-router'
import { Alert } from 'basalt-ui/ui/alert'
import { cn, vars } from 'basalt-ui/core/cn'
import { Button } from 'basalt-ui/ui/button'
import {
  Fragment,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { createPortal } from 'react-dom'
import { useAppEnv } from '../app-env.tsx'
import { routeErrorRecorder } from '../features/errors/capture.ts'
import { usePrefs } from '../prefs.ts'
import { useAnnouncer } from './announcer.tsx'
import { Help, RoomBar } from './bar.tsx'
import { deferred, prefetchDeferred, usePartFailure } from './deferred.tsx'
import { besideOf, COLUMN_PX, layoutOf, SIDE_PX, useBoxSize } from './layout.ts'
import { KickConfirm } from './kick-confirm.tsx'
import {
  clampWidth,
  DEFAULT_WIDTH,
  panelFromSearch,
  RAIL_PANEL_IDS,
} from './panel-rail/panel-store.ts'
import { usePanelState } from './panel-rail/use-panel-state.ts'
import { PhoneFrame } from './phone-frame.tsx'
import { contributions, useFeatures } from './registry.ts'
import {
  type CommandGate,
  NO_FELT_STEPS,
  RoomContextProvider,
  type RoomContextValue,
} from './room-context.tsx'
import { OPEN_STATUSES, SHELL_SCREENS } from './status.tsx'
import { useRoom } from './use-room.ts'

/** The bar's box: it sticks to the top of the window and says its height, measured before the first paint. */
function StickyBar(props: {
  readonly onHeight: (px: number) => void
  readonly children: ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  const { height } = useBoxSize(box)
  const { onHeight } = props
  useLayoutEffect(() => onHeight(height), [height, onHeight])
  return (
    <div ref={box} className="sticky top-0 z-bar">
      {props.children}
    </div>
  )
}

// What lies over the table follows it: the sheets, and the command palette with its keys.
const RoomPalette = deferred(() => import('./palette.tsx'), 'RoomPalette')
const PanelSheet = deferred(() => import('./sheets.tsx'), 'PanelSheet')
const SettingsSheet = deferred(() => import('./sheets.tsx'), 'SettingsSheet')
const ToastHost = deferred(() => import('./toasts.ts'), 'ToastHost')
// The rail's icons, its panel and the table's slide (motion) follow the table too; the shell keeps their boxes.
const PanelRail = deferred(() => import('./panel-rail/rail.tsx'), 'PanelRail')
const RailPanel = deferred(() => import('./panel-rail/rail-panel.tsx'), 'RailPanel')
const PanelSlide = deferred(() => import('./panel-rail/rail-panel.tsx'), 'PanelSlide')

/** How long a passing notice stays above the table. */
const NOTICE_MS = 6_000

/** How long the way home waits for the room to answer a leave before it goes on: a dead connection never holds the page. */
const HOME_LEAVE_MS = 1_000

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
  /** The route's `?panel=`: the panel this visit opens with, until the person picks one. */
  readonly panel: string | null
  readonly children: ReactNode
}) {
  const { t, i18n } = useLingui()
  const features = useFeatures()
  const navigate = useNavigate()
  const room = useRoom(props.slug)
  const { state } = room
  const { status, view } = state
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
  const rail = usePanelState({ container: width, deepLink: props.panel })
  // A box not measured yet counts as wide, as the layout does (layout.ts).
  const railed = width === 0 || (rail.shown && !side)
  const panelBox = useRef<HTMLElement>(null)
  const slide = useRef<HTMLDivElement>(null)
  // The stage's width, the main box less its padding: a notice lies over the table column, never over the round's
  // column beside it (table-stage.tsx).
  const main = useRef<HTMLElement>(null)
  const stageWidth = Math.max(0, useBoxSize(main).width - 32)
  const noticeEnd = stageWidth > 0 && besideOf(stageWidth) ? 16 + COLUMN_PX + 16 : 16
  // The width while the handle moves; stored once it is let go.
  const [dragged, setDragged] = useState<number | null>(null)
  // The bar's height, for the panel and the rail's icons under it.
  const [barHeight, setBarHeight] = useState(0)
  // The session the refusal answers: a result that lands after a switch is not the new room's.
  const [notice, setNotice] = useState<{
    readonly kind: 'offline' | 'refused'
    readonly session: number
  } | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [panel, setPanel] = useState<string | null>(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  // What is not part of the first seat is mounted and fetched once the content is on screen (deferred.tsx).
  const [drawn, setDrawn] = useState(false)
  const [feltSteps, setFeltSteps] = useState(NO_FELT_STEPS)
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
  const [passing, setPassing] = useState<{ readonly text: string } | null>(null)
  // A switch to another room starts with none of the last room's notices, panels or sheets. The state above is not
  // drawn anew with the room, so it is reset here, as the render happens, before anything of the old room paints.
  const [sessionSeen, setSessionSeen] = useState(room.session)
  if (sessionSeen !== room.session) {
    setSessionSeen(room.session)
    setPassing(null)
    setNotice(null)
    setPanel(null)
    setSettingsOpen(false)
    setPaletteOpen(false)
  }
  useEffect(() => {
    if (passing === null) return
    const handle = timers.setTimeout(() => setPassing(null), NOTICE_MS)
    return () => timers.clearTimeout(handle)
  }, [passing, timers])

  const name = view?.room.name ?? ''
  const title = name.trim() === '' ? (view?.room.slug ?? props.slug) : name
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
    setNotice(
      result.ok ? null : { kind: result.reason === 'offline' ? 'offline' : 'refused', session },
    )
  }
  const run: RoomContextValue['run'] = async (command) => {
    for (const gate of gates.current) if (gate(command, () => send(command))) return
    await send(command)
  }
  // Home is a deliberate leave, as the People panel's button is: the others read "left", not a seat held as lost. Another
  // tab of this device that sits in the room keeps the seat, since a leave would end it there too.
  const leaveForHome =
    status === 'live' && view !== null
      ? async () => {
          let gaveUp = false
          const bound = Promise.withResolvers<void>()
          const handle = timers.setTimeout(bound.resolve, HOME_LEAVE_MS)
          const leave = async () => {
            if (await env.tabs.elsewhere(props.slug)) return
            setLeaving(true)
            const result = await room.send({ type: 'seat.leave', payload: {} })
            gaveUp = result.ok || result.reason === 'lost'
          }
          await Promise.race([leave(), bound.promise])
          timers.clearTimeout(handle)
          void navigate({ to: '/room', replace: gaveUp })
        }
      : null
  const open = OPEN_STATUSES.has(status) && view !== null
  // The rail's panels are a room's: while a status covers the table the settings are the sheet, and the other panels
  // wait for the room.
  const openSettings = () => (railed && open ? rail.openPanel('settings') : setSettingsOpen(true))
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
    const link = railed ? null : panelFromSearch({ panel: props.panel }, RAIL_PANEL_IDS)
    if (link === 'settings') setSettingsOpen(true)
    else if (link !== null) setPanel(link)
  }
  const context: RoomContextValue = {
    slug: props.slug,
    state,
    view,
    self: view === null ? undefined : ownSeat(view),
    room,
    run,
    leaveForHome,
    addGate: (gate) => {
      gates.current.add(gate)
      return () => void gates.current.delete(gate)
    },
    showNotice: (text) => {
      setPassing({ text })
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
      if (railed) return rail.openPanel(id)
      // The two segments of the phone's Room sheet that are no feature's panel.
      if (id === 'people' || id === 'result') return setPanel(id)
      if (features.some((feature) => feature.id === id && feature.panel !== undefined)) setPanel(id)
    },
    closePanel: () => {
      // Only the rail's own close is remembered: a sheet closed below 700 px leaves the wide panel as it was.
      if (railed && open) rail.closePanel()
      setPanel(null)
      setSettingsOpen(false)
    },
    drawn,
    contentDrawn: () => {
      setDrawn(true)
      prefetchDeferred()
    },
  }

  const Screen = left
    ? undefined
    : (features.find((feature) => feature.screens?.[status] !== undefined)?.screens?.[status] ??
      SHELL_SCREENS[status])
  const panels = contributions(features, (feature) => feature.panel)
  const docks = contributions(features, (feature) => feature.dock)
  const dockList = docks.map(({ feature, Dock }) => <Dock key={feature} />)
  // The feedback form, which no rail icon opens and no segment holds, is behind the help button.
  const links = open
    ? panels.map((item) => ({ feature: item.feature, title: i18n._(item.title) }))
    : []
  const feedback = links.find((link) => link.feature === 'feedback') ?? null
  const shownPanel = railed && open ? rail.open : null
  const { docks: pushes } = rail.docking
  const panelWidth = dragged === null ? rail.docking.width : clampWidth(dragged, width)
  const pushed = shownPanel !== null && pushes ? panelWidth : 0
  const featurePanel = panels.find((item) => item.feature === shownPanel)
  const panelTitle =
    shownPanel === 'people'
      ? t`People`
      : shownPanel === 'settings'
        ? t`Settings`
        : featurePanel === undefined
          ? ''
          : i18n._(featurePanel.title)

  const phone = layout === 'narrow' && open
  // What the room says in passing: a poke lies over the table's top margin and over the phone's strip, where it moves
  // nothing. The tint of an alert is see-through, so each paints the page behind it.
  const passingNotice =
    passing === null ? null : (
      <Alert tone="info" data-testid="room-notice">
        {passing.text}
      </Alert>
    )
  // What needs the person's attention stays above the table.
  const notices = (
    <>
      {notice === null || notice.session !== room.session ? null : (
        <Alert tone="warn" data-testid="notice">
          {notice.kind === 'offline'
            ? t`You are offline. Try again when the connection is back.`
            : t`The room did not accept that. Try again.`}
        </Alert>
      )}
      {failure === undefined ? null : (
        <Alert tone="warn" title={t`Part of the room did not load`} data-testid="part-failed">
          <div className="flex flex-col items-start gap-3">
            <p>{t`Check your connection and reload the page.`}</p>
            <Button variant="secondary" data-testid="part-reload" onClick={env.reload}>
              {t`Reload page`}
            </Button>
          </div>
        </Alert>
      )}
    </>
  )

  return (
    <RoomContextProvider value={context}>
      <div
        ref={frame}
        data-testid="room"
        data-layout={layout}
        data-keys={keys ? 'ready' : undefined}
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
                  {Screen === undefined ? null : (
                    <div data-testid="connection-slot">
                      <Screen />
                    </div>
                  )}
                  {notices}
                  {passingNotice}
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
            <>
              {/* The bar stays at the top of the window: the panel under it is the window's height less the bar's, so
                  it never reaches past the window's bottom edge or under the bar. */}
              <StickyBar onHeight={setBarHeight}>
                <RoomBar
                  title={title}
                  narrow={!railed}
                  settings={!railed || !open}
                  feedback={feedback}
                  onOpenPanel={context.openPanel}
                  onOpenPalette={() => setPaletteOpen(true)}
                />
              </StickyBar>
              {/* Isolated, so the panel's and the rail's layers stay under the bar's; clipped, so a panel that slides in
                  from the rail never widens the page. */}
              <div
                className="relative isolate flex flex-1 overflow-x-clip"
                style={vars({
                  '--rail-top': `${barHeight}px`,
                  '--rail-h': `calc(100dvh - ${barHeight}px)`,
                })}
              >
                <main ref={main} className="relative flex min-w-0 flex-1 flex-col gap-4 p-4">
                  {notices}
                  {/* The connection's notice and a poke lie over the felt's top margin: nothing moves when they come or go. The
                      alerts' tint is see-through, so each paints the page behind it. */}
                  <div
                    className="pointer-events-none absolute start-4 end-(--notice-end) top-2 z-sticky flex flex-col gap-2 *:pointer-events-auto *:rounded-inset *:bg-background"
                    style={vars({ '--notice-end': `${noticeEnd}px` })}
                  >
                    {open && Screen !== undefined ? (
                      <div data-testid="connection-slot">
                        <Screen />
                      </div>
                    ) : null}
                    {passingNotice}
                  </div>
                  {open ? (
                    <>
                      <div ref={slide}>{props.children}</div>
                      {/* The docks stand at the head of the stage's round's column, over the result card; with no
                          stage on the page, after it. */}
                      {roundColumn === null ? dockList : createPortal(dockList, roundColumn)}
                    </>
                  ) : (
                    <div className="flex min-h-96 flex-1 items-center justify-center">
                      {/* A box of its own keeps the screen's card as tall as its words: beside the rail the stage has a
                      height, and basalt's only-child card would fill it. */}
                      <div className="flex w-full justify-center">
                        {Screen === undefined ? null : <Screen />}
                      </div>
                    </div>
                  )}
                </main>
                {railed ? (
                  // The rail's column stands from the first paint, so nothing moves when its icons arrive. It comes before the
                  // panel in the page, so Tab goes from an icon into the panel it opened, and is drawn after it, at the edge.
                  <aside
                    aria-label={t`Panels`}
                    className="relative z-chrome order-last w-14 shrink-0 border-s border-border bg-background"
                  >
                    <div className="sticky top-(--rail-top) flex justify-center py-2">
                      {open ? <PanelRail open={shownPanel} onToggle={rail.togglePanel} /> : null}
                    </div>
                  </aside>
                ) : null}
                {shownPanel === null ? null : (
                  // The panel's box: its width is laid out at once, so the table takes its final width in one layout and
                  // slides there (PanelSlide). From 1280 px it stands beside the table, below it lies over the table.
                  <aside
                    ref={panelBox}
                    aria-label={panelTitle}
                    data-testid="panel"
                    data-panel={shownPanel}
                    data-docking={pushes ? 'push' : 'float'}
                    style={vars({
                      '--rail-panel-w': `${panelWidth}px`,
                      '--rail-panel-max': `${clampWidth(Number.MAX_SAFE_INTEGER, width)}px`,
                    })}
                    className={cn(
                      'w-(--rail-panel-w) max-w-(--rail-panel-max) border-s border-border bg-background',
                      pushes ? 'shrink-0' : 'absolute inset-y-0 end-14 z-panel shadow-overlay',
                    )}
                  >
                    <div className="sticky top-(--rail-top) h-(--rail-h)">
                      <RailPanel
                        id={shownPanel}
                        title={panelTitle}
                        box={panelBox}
                        onClose={rail.closePanel}
                        onResize={setDragged}
                        onCommit={(px) => {
                          setDragged(null)
                          rail.resize(px ?? DEFAULT_WIDTH)
                        }}
                      />
                    </div>
                  </aside>
                )}
              </div>
              <PanelSlide
                table={slide}
                panel={panelBox}
                width={panelWidth}
                pushed={pushed}
                open={rail.open}
              />
            </>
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
