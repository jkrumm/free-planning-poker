import { currentRound, NOTICE_QUIET_MS } from '@fpp/room-core/view'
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
  tableView,
} from '../table-entry.ts'
import { Drawn } from './drawn.tsx'
import { useBoxSize } from './layout.ts'
import { useRoomContext } from './room-context.tsx'
import { useFeatures } from './registry.ts'
import { useKeyboardInUse } from './use-keyboard-in-use.ts'
import { useRoomClock } from './use-room-clock.ts'

/** The table's clock moves only while the round counts down to something: the reveal countdown or the round timer. */
const TICK_MS = 250

/**
 * The table in the box the layout gives it, with the room's view, the person's preferences and the catalogue's words. It
 * is docked: the round dock under it shows the topic and the timer (features/round), and the table's centre offers the
 * next step, as the dock does.
 */
export function TableStage() {
  const env = useAppEnv()
  const { i18n } = useLingui()
  const room = useRoomContext()
  const { view, state, prefs, run } = room
  const features = useFeatures()
  const box = useRef<HTMLDivElement>(null)
  const size = useBoxSize(box)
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
  return (
    // The table fills exactly this box. 640 px high is the least its layout holds 30 seats in (packages/table, layout.ts),
    // and the box never changes with the round, so no plate moves when the docks below it grow. Escape in the rail's
    // panel gives focus back here (panel-rail/rail-panel.tsx).
    <div ref={box} data-testid="table" tabIndex={-1} className="h-160 rounded-inset focus-ring">
      {view === null ? null : (
        // The table is a chunk of its own; until it has loaded the box stays empty.
        <Suspense fallback={null}>
          <Table
            view={tableView(view, state.ownVote)}
            now={now}
            size={size}
            preferences={tablePreferences(prefs, { dark, reducedMotion })}
            messages={tableMessages(i18n.locale)}
            onIntent={(intent) => {
              // A reaction is an effect, sent as it is thrown; one the client drops (faster than its rate limit, or offline) is
              // simply not drawn, as a missed throw. Every other intent is a command.
              const fx = fxOf(intent)
              if (fx !== null) return void room.room.sendFx(fx)
              const command = commandOf(intent, view)
              if (command !== null) void run(command)
            }}
            effects={tableEffects(state.effects)}
            docked
            {...(keyboard && round !== null ? { keyHints: tableKeyHints(round.deck) } : {})}
            {...(quietUntil === null ? {} : { quietUntil })}
            {...(Center === undefined ? {} : { center: <Center /> })}
          />
          <Drawn />
        </Suspense>
      )}
    </div>
  )
}
