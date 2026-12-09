import { SPECIAL_CARDS } from '@fpp/room-core/types'
import { currentRound, NOTICE_QUIET_MS } from '@fpp/room-core/view'
import { TABLE_MIN_PX, tableFloor } from '@fpp/table/layout'
import { vars } from 'basalt-ui/core/cn'
import { useLingui } from '@lingui/react'
import { Suspense, useRef, useSyncExternalStore } from 'react'
import { useAppEnv } from '../app-env.tsx'
import {
  commandOf,
  fxOf,
  Table,
  tableEffects,
  tableKeyHints,
  tableMessages,
  tablePreferences,
  type TableProps,
  tableView,
} from '../table-entry.ts'
import { Drawn } from './drawn.tsx'
import { PhoneTable } from './phone-table.tsx'
import { SideTable } from './side-table.tsx'
import { asideOf, useBoxSize } from './layout.ts'
import { useDockSlot, useRoomContext } from './room-context.tsx'
import { useFeatures } from './registry.ts'
import { useKeyboardInUse } from './use-keyboard-in-use.ts'
import { useRoomClock } from './use-room-clock.ts'

/** The table's clock moves only while the round counts down to something: the reveal countdown or the round timer. */
const TICK_MS = 250

/** Everything a table is given but its box and its part: one view and one way out, however often it is mounted. */
export type Shared = Omit<TableProps, 'size' | 'part'>

export function useTable(): Shared | null {
  const env = useAppEnv()
  const { i18n } = useLingui()
  const room = useRoomContext()
  const { view, state, prefs, run } = room
  const features = useFeatures()
  const round = view === null ? null : currentRound(view)
  const counting = round !== null && (round.countdown !== null || round.timerEndsAt !== null)
  const now = useRoomClock(counting ? TICK_MS : null)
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
    ...(keyboard && round !== null ? { keyHints: tableKeyHints(round.deck) } : {}),
    ...(quietUntil === null ? {} : { quietUntil }),
    ...(Center === undefined ? {} : { center: <Center /> }),
  }
}

/**
 * The table in the box the layout gives it, with the room's view, the person's preferences and the catalogue's words. It
 * is docked: the round's strip beside it shows the topic and the timer (features/round), and the table's centre offers
 * the next step, as the strip does. In the phone frame it is two parts: the felt here and the hand in the bottom dock. On
 * a tablet on its side, in a box too narrow for the table's wide layout, it is three: the felt, its hand and the
 * result beside it (side-table.tsx).
 */
export function TableStage() {
  const table = useTable()
  const slot = useDockSlot()
  // The stage follows its own box (layout.ts, ASIDE_PX): not measured yet, it is the whole table.
  const frame = useRef<HTMLDivElement>(null)
  const { width } = useBoxSize(frame)
  if (slot !== undefined) return <PhoneTable table={table} slot={slot} />
  return (
    <div ref={frame}>{asideOf(width) ? <SideTable table={table} /> : <Whole table={table} />}</div>
  )
}

/** What stands above the table (the room's padding) and under it (a gap, the padding, and the round bar's tallest state: the topic row, the tally and the final values). */
const AROUND_PX = 16 + 16 + 16 + 176
/** The most the table grows to in a tall window: the felt keeps its proportions (a stadium about twice as wide as high at 1800 px). */
const TABLE_MAX_PX = 880

function Whole(props: { readonly table: Shared | null }) {
  const box = useRef<HTMLDivElement>(null)
  const size = useBoxSize(box)
  const { table } = props
  const round = table === null ? null : currentRound(table.view)
  const floor =
    table === null || round === null
      ? TABLE_MIN_PX
      : tableFloor({
          players: table.view.seats.filter((seat) => seat.role === 'player').length,
          width: size.width,
          // The inputs the table lays itself out with (packages/table, table.tsx): the hand is the deck and the special cards,
          // and a calm room, or one with reactions off, draws none.
          handCount: round.deck.cards.length + SPECIAL_CARDS.length,
          reactionCount:
            table.preferences.calm || table.view.room.settings.reactions === false
              ? 0
              : table.messages.reactions.length,
        })
  return (
    // The table fills exactly this box: the window's height under the room's bar less what stands under the table, from
    // the least its layout holds these seats in (packages/table, layout.ts, `tableFloor`) up to a ceiling. The box follows
    // the window and the seats and never the round, so no plate moves when the docks below it grow. Escape in the rail's
    // panel gives focus back here (panel-rail/rail-panel.tsx).
    <div
      ref={box}
      data-testid="table"
      tabIndex={-1}
      className="h-(--table-h) rounded-inset focus-ring"
      style={vars({
        '--table-h': `clamp(${floor}px, calc(100dvh - var(--rail-top, 0px) - ${AROUND_PX}px), ${TABLE_MAX_PX}px)`,
      })}
    >
      {props.table === null ? null : (
        // The table is a chunk of its own; until it has loaded the box stays empty.
        <Suspense fallback={null}>
          <Table {...props.table} size={size} />
          <Drawn />
        </Suspense>
      )}
    </div>
  )
}
