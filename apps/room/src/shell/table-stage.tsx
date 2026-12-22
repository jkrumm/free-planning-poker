import type { RoundView } from '@fpp/room-core/protocol'
import { LIMITS } from '@fpp/room-core/types'
import { currentRound, NOTICE_QUIET_MS, roundStatus } from '@fpp/room-core/view'
import { cn, vars } from 'basalt-ui/core/cn'
import { ScrollArea } from 'basalt-ui/ui/scroll-area'
import { useLingui } from '@lingui/react'
import { Suspense, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useAppEnv } from '../app-env.tsx'
import { tableView } from '../own-view.ts'
import {
  commandOf,
  fxOf,
  Table,
  tableEffects,
  tableKeyHints,
  tableMessages,
  tablePreferences,
  type TableProps,
} from '../table-entry.ts'
import { Drawn } from './drawn.tsx'
import { feltHeight, Hand, handHeight, PhoneTable, WITH_CENTRE_PX } from './phone-table.tsx'
import { besideOf, COLUMN_PX, useBoxSize } from './layout.ts'
import { NO_FELT_STEPS, useDockSlot, useRoomContext } from './room-context.tsx'
import { useFeatures } from './registry.ts'
import { useKeyboardInUse } from './use-keyboard-in-use.ts'
import { useRoomClock } from './use-room-clock.ts'

/** The table's clock moves only while the round counts down to a reveal: the countdown's seconds are the one thing the stage draws from it. */
const TICK_MS = 250

/** Whether the stage's clock runs for this round. The round timer is not the stage's: the round bar draws it (features/round). */
export function stageClockCounts(
  round: Pick<RoundView, 'countdown' | 'timerEndsAt'> | null,
): boolean {
  return round !== null && round.countdown !== null
}

/** Everything a table is given but its box and its part: one view and one way out, however often it is mounted. */
export type Shared = Omit<TableProps, 'size' | 'part'>

export function useTable(): Shared | null {
  const env = useAppEnv()
  const { i18n } = useLingui()
  const room = useRoomContext()
  const { view, state, prefs, run } = room
  const features = useFeatures()
  const round = view === null ? null : currentRound(view)
  const now = useRoomClock(stageClockCounts(round) ? TICK_MS : null)
  // The hand's cards show their keys only to a person who is using the keyboard.
  const keyboard = useKeyboardInUse()
  // Nothing sounds right after the person's own welcome: what the view brings then is not news. On the room's clock.
  const quietUntil =
    state.welcomedAt === null ? null : state.welcomedAt + NOTICE_QUIET_MS + state.clockOffset
  // A theme of `system` follows the system while the room is open, as basalt-ui's provider does for the page.
  const dark = useSyncExternalStore(env.watchSystem, env.prefersDark)
  const reducedMotion = useSyncExternalStore(env.watchSystem, env.prefersReducedMotion)
  // The first feature with a centre that has something to show now: a table frames whatever it is handed.
  const Center = features.find(
    (feature) => feature.center !== undefined && (feature.centerShown?.(room) ?? true),
  )?.center
  if (view === null) return null
  return {
    view: tableView(view, state.ownVote),
    now,
    preferences: tablePreferences(prefs, { dark, reducedMotion }),
    messages: tableMessages(i18n.locale),
    onIntent: (intent) => {
      // A reaction is an effect, sent as it is thrown; one the client drops (faster than its rate limit, or offline) is
      // simply not drawn, as a missed throw. Every other intent is a command.
      const fx = fxOf(intent)
      if (fx !== null) return void room.room.sendFx(fx)
      const command = commandOf(intent, view)
      if (command !== null) void run(command)
    },
    effects: tableEffects(state.effects),
    docked: true,
    before: room.roundBefore,
    ...(keyboard && round !== null ? { keyHints: tableKeyHints(round.deck) } : {}),
    ...(quietUntil === null ? {} : { quietUntil }),
    ...(Center === undefined ? {} : { center: <Center /> }),
  }
}

/** The room's padding above and under the stage. */
const PADDING_PX = 32
/** The gap between the felt and the hand, and between the stage's columns. */
const GAP_PX = 16
/** A standing felt is at most twice as high as wide: a tall window leaves the rest under the hand. */
const STANDING_MOST = 2

/**
 * The table in the stage the layout gives it (docs/v9/evidence/room-layout.md). In the phone frame it is two parts: the
 * felt here and the hand in the bottom dock. From 700 px it is the table column, the felt with its hand under it, and
 * the round's column beside it (under the hand on a stage under 680 px): the head the shell mounts the round's bar in,
 * over the result card. A panel narrows the table column alone, so the card keeps its place.
 */
export function TableStage() {
  const table = useTable()
  const slot = useDockSlot()
  // The stage follows its own box (layout.ts, BESIDE_PX): not measured yet, the column stands beside.
  const frame = useRef<HTMLDivElement>(null)
  const { width } = useBoxSize(frame)
  const framed = slot === undefined && table !== null
  // The invitation over a lone seat takes the felt's reveal; the felt part holds no vote again and no next topic.
  useFeltSteps(framed && table.center === undefined, false)
  if (slot !== undefined) return <PhoneTable table={table} slot={slot} />
  return (
    <div
      ref={frame}
      data-testid="stage"
      className={cn('flex gap-4', besideOf(width) ? 'flex-row items-start' : 'flex-col')}
      style={vars({
        '--stage-h': `calc(100dvh - var(--basalt-rail-top, 0px) - ${PADDING_PX}px)`,
        '--column-w': `${COLUMN_PX}px`,
      })}
    >
      <TableColumn table={table} />
      <RoundColumn table={table} beside={besideOf(width)} />
    </div>
  )
}

/** Tells the round bar what the felt on screen offers, before the first paint. */
function useFeltSteps(reveal: boolean, next: boolean) {
  const { setFeltSteps } = useRoomContext()
  useLayoutEffect(() => {
    setFeltSteps({ reveal, next })
    return () => setFeltSteps(NO_FELT_STEPS)
  }, [reveal, next, setFeltSteps])
}

/**
 * The felt and its hand. The felt takes the window's height under the bar less the room's padding, the gap and the
 * hand, at least what its seats need (more seats than the window holds scroll the page) and, standing, at most twice
 * its width. The hand's height is the deck's alone, so nothing moves when the round does.
 */
function TableColumn(props: { readonly table: Shared | null }) {
  const { table } = props
  const felt = useRef<HTMLDivElement>(null)
  const { width } = useBoxSize(felt)
  const floor =
    table === null
      ? 0
      : Math.max(feltHeight(table.view, width), table.center === undefined ? 0 : WITH_CENTRE_PX)
  const hand = table === null ? 0 : handHeight(table.view, width)
  const most = width === 0 ? Number.MAX_SAFE_INTEGER : width * STANDING_MOST
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4">
      {/* The felt's box: Escape in the rail's panel gives focus back here (room-shell.tsx). */}
      <div
        ref={felt}
        data-testid="table"
        tabIndex={-1}
        className="h-(--felt-h) rounded-inset focus-ring"
        style={vars({
          '--felt-h': `max(${floor}px, min(calc(var(--stage-h) - ${GAP_PX + hand}px), ${most}px))`,
        })}
      >
        {table === null ? null : (
          <Suspense fallback={null}>
            <FeltPart table={table} width={width} />
            <Drawn />
          </Suspense>
        )}
      </div>
      {table === null ? null : <Hand table={table} />}
    </div>
  )
}

/** The felt part in its box, sized by the box's measured height (the box's height is CSS: the window's). */
function FeltPart(props: { readonly table: Shared; readonly width: number }) {
  const box = useRef<HTMLDivElement>(null)
  const { height } = useBoxSize(box)
  return (
    <div ref={box} className="size-full">
      <Table {...props.table} part="felt" size={{ width: props.width, height }} />
    </div>
  )
}

/**
 * The pokes of the Votes card: offered 20 s into a round somebody still holds up (`roundStatus`). The room takes one
 * effect per seat in 2 s, so after one poke every button rests that long; it rests too while the room is not live.
 */
function usePoking(table: Shared | null): Pick<TableProps, 'pokes' | 'onIntent'> | null {
  const { room, state } = useRoomContext()
  const { timers } = useAppEnv().ports
  const [resting, setResting] = useState<{ readonly since: number } | null>(null)
  useEffect(() => {
    if (resting === null) return
    const handle = timers.setTimeout(() => setResting(null), LIMITS.fxIntervalMs)
    return () => timers.clearTimeout(handle)
  }, [resting, timers])
  const voting = table !== null && currentRound(table.view).state === 'voting'
  // A second is close enough for the twentieth one.
  const now = useRoomClock(voting ? 1_000 : null)
  if (table === null || !roundStatus(table.view, now).missing) return null
  return {
    pokes: resting !== null || state.status !== 'live' ? 'resting' : 'ready',
    onIntent: (intent) => {
      const fx = intent.type === 'poke' ? fxOf(intent) : null
      if (fx === null) return table.onIntent(intent)
      if (room.sendFx(fx)) setResting({ since: timers.now() })
    },
  }
}

/**
 * The round's column: its head, where the shell mounts the features' docks (the round's bar, room-shell.tsx), over the
 * result card, which takes the rest of the window's height and scrolls inside itself (the table's `card` part). It
 * stands there while people vote (who has voted and who has not) as after the reveal.
 */
function RoundColumn(props: { readonly table: Shared | null; readonly beside: boolean }) {
  const { table } = props
  const { setRoundColumn } = useRoomContext()
  const card = useRef<HTMLDivElement>(null)
  const size = useBoxSize(card)
  const revealed = table !== null && currentRound(table.view).state === 'revealed'
  const poking = usePoking(table)
  return (
    <div
      className={cn(
        'flex h-(--stage-h) shrink-0 flex-col gap-4',
        props.beside ? 'w-(--column-w)' : 'w-full',
      )}
    >
      {/* A scroll region the bar never overflows: it keeps the card's scrollbar gutter, so the bar's edge is the card's. */}
      <ScrollArea fit="wrap" className="shrink-0">
        <div ref={setRoundColumn} className="flex flex-col" />
      </ScrollArea>
      <div ref={card} data-testid="table-result" className="min-h-0 flex-1">
        {table === null ? null : (
          <Suspense fallback={null}>
            {/* The suite's id means the revealed votes alone. */}
            <div data-testid={revealed ? 'result' : undefined}>
              <Table {...table} {...poking} part="card" size={size} />
            </div>
          </Suspense>
        )}
      </div>
    </div>
  )
}
