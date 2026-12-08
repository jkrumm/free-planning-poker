import type { ClientStatus } from '@fpp/room-client'
import { msg } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useNavigate } from '@tanstack/react-router'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { Fragment, type ReactNode, useEffect, useRef, useState } from 'react'
import { useAppEnv } from '../app-env.tsx'
import { routeErrorRecorder } from '../features/errors/capture.ts'
import { usePrefs } from '../prefs.ts'
import { useAnnouncer } from './announcer.tsx'
import { RoomBar } from './bar.tsx'
import { deferred, prefetchDeferred, usePartFailure } from './deferred.tsx'
import { layoutOf, useBoxSize } from './layout.ts'
import { PanelCard } from './panel-card.tsx'
import { KickConfirm } from './kick-confirm.tsx'
import { PeopleRail } from './people-rail.tsx'
import { contributions, useFeatures } from './registry.ts'
import { type CommandGate, RoomContextProvider, type RoomContextValue } from './room-context.tsx'
import { OPEN_STATUSES, SHELL_SCREENS } from './status.tsx'
import { useRoom } from './use-room.ts'

// What lies over the table follows it: the sheets, and the command palette with its keys.
const RoomPalette = deferred(() => import('./palette.tsx'), 'RoomPalette')
const PanelSheet = deferred(() => import('./sheets.tsx'), 'PanelSheet')
const SettingsSheet = deferred(() => import('./sheets.tsx'), 'SettingsSheet')

/** How long a passing notice stays above the table. */
const NOTICE_MS = 6_000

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
 * strips under it, the people rail, the panels beside the docks from 1100 px of the room's own width (the table keeps
 * the width for its own result column) and as sheets below, the settings
 * sheet, the command palette and the live region. What is in it comes from the features (`src/features/index.ts`);
 * `children` is the route's content, the table or a feature's page.
 */
export function RoomShell(props: { readonly slug: string; readonly children: ReactNode }) {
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
  const layout = layoutOf(useBoxSize(frame).width)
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
  const [keys, setKeys] = useState(false)
  const { announce, region } = useAnnouncer()
  const env = useAppEnv()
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
  const context: RoomContextValue = {
    slug: props.slug,
    state,
    view,
    self: view?.seats.find((seat) => seat.index === view.self),
    room,
    run,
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
    openSettings: () => setSettingsOpen(true),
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
  const open = OPEN_STATUSES.has(status) && view !== null
  const wide = layout === 'wide'
  const panels = contributions(features, (feature) => feature.panel)
  const docks = contributions(features, (feature) => feature.dock)

  return (
    <RoomContextProvider value={context}>
      <div
        ref={frame}
        data-testid="room"
        data-layout={layout}
        data-keys={keys ? 'ready' : undefined}
        className="flex min-h-dvh flex-col bg-background"
      >
        {/* A switch to another room draws everything anew, so nothing a feature holds of the last room stays. The
            measured box above is not drawn anew: its size is watched once. */}
        <Fragment key={room.session}>
          <RoomBar
            title={title}
            panels={
              open && !wide
                ? panels.map((item) => ({ feature: item.feature, title: i18n._(item.title) }))
                : []
            }
            onOpenPanel={setPanel}
            onOpenPalette={() => setPaletteOpen(true)}
          />
          {/* A phone gives the table's hand the height: less air above the table (e2e/polish, one thumb). */}
          <main
            className={`relative flex min-w-0 flex-1 flex-col gap-4 ${layout === 'narrow' && open ? 'px-4 pt-1 pb-4' : 'p-4'}`}
          >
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
            {passing === null ? null : (
              <Alert tone="info" data-testid="room-notice">
                {passing.text}
              </Alert>
            )}
            {open ? (
              <>
                {/* The connection's notice lies over the table's top margin: nothing moves when it comes or goes. The alert's
                    tint is see-through, so the slot paints the page behind it. */}
                {Screen === undefined ? null : (
                  <div
                    data-testid="connection-slot"
                    className="absolute inset-x-4 top-2 z-sticky rounded-inset bg-background"
                  >
                    <Screen />
                  </div>
                )}
                {props.children}
                <div className="flex items-start gap-4">
                  <div className="flex min-w-0 flex-1 flex-col gap-4">
                    {docks.map(({ feature, Dock }) => (
                      <Dock key={feature} />
                    ))}
                    {wide ? null : <PeopleRail />}
                  </div>
                  {wide ? (
                    // A region, not an aside: it stands inside the main content, beside the docks under the table.
                    <section
                      aria-label={t`People and panels`}
                      className="flex w-96 shrink-0 flex-col gap-4"
                    >
                      <PeopleRail />
                      {panels.map(({ feature, title: panelTitle, Panel }) => (
                        <PanelCard key={feature} feature={feature} title={i18n._(panelTitle)}>
                          <Panel />
                        </PanelCard>
                      ))}
                    </section>
                  ) : null}
                </div>
              </>
            ) : (
              <div className="flex min-h-96 flex-1 items-center justify-center">
                {Screen === undefined ? null : <Screen />}
              </div>
            )}
          </main>
          {drawn || panel !== null ? (
            <PanelSheet
              feature={open && !wide ? panel : null}
              onClose={() => setPanel(null)}
              layout={layout}
            />
          ) : null}
          {drawn || settingsOpen ? (
            <SettingsSheet
              open={settingsOpen}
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
          {features.map(({ id, observer: Observer }) =>
            Observer === undefined ? null : <Observer key={id} />,
          )}
        </Fragment>
      </div>
    </RoomContextProvider>
  )
}
