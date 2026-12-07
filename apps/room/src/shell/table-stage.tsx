import { currentRound } from '@fpp/room-core/view'
import { useLingui } from '@lingui/react'
import { Suspense, useRef, useSyncExternalStore } from 'react'
import { useAppEnv } from '../app-env.tsx'
import {
  commandOf,
  Table,
  tableEffects,
  tableMessages,
  tablePreferences,
  tableView,
} from '../table-entry.ts'
import { useBoxSize } from './layout.ts'
import { useRoomContext } from './room-context.tsx'
import { useFeatures } from './registry.ts'
import { useRoomClock } from './use-room-clock.ts'

/** The table's clock moves only while the round counts down to something: the reveal countdown or the round timer. */
const TICK_MS = 250

/** The table in the box the layout gives it, with the room's view, the person's preferences and the catalogue's words. */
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
  // A theme of `system` follows the system while the room is open, as basalt-ui's provider does for the page.
  const dark = useSyncExternalStore(env.watchSystem, env.prefersDark)
  const reducedMotion = useSyncExternalStore(env.watchSystem, env.prefersReducedMotion)
  // The first feature with a centre that has something to show now: a table frames whatever it is handed.
  const Center = features.find(
    (feature) => feature.center !== undefined && (feature.centerShown?.(room) ?? true),
  )?.center
  return (
    <div ref={box} data-testid="table" className="flex min-h-96 flex-col">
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
              const command = commandOf(intent, view)
              if (command !== null) void run(command)
            }}
            effects={tableEffects(state.effects)}
            {...(Center === undefined ? {} : { center: <Center /> })}
          />
        </Suspense>
      )}
    </div>
  )
}
