import { currentRound } from '@fpp/room-core/view'
import { useLingui } from '@lingui/react'
import { useEffect, useRef, useState } from 'react'
import { useAppEnv } from '../app-env.tsx'
import {
  commandOf,
  NO_EFFECTS,
  Table,
  tableMessages,
  tablePreferences,
  tableView,
} from '../table-entry.ts'
import { useBoxSize } from './layout.ts'
import { useRoomContext } from './room-context.tsx'
import { useFeatures } from './registry.ts'

const TICK_MS = 250

/**
 * The room's clock for the table: the device's, read again every 250 ms while the round counts down to something (the
 * reveal countdown or the round timer) and left alone otherwise, so a quiet table renders nothing.
 */
function useRoomClock(counting: boolean): number {
  const { timers } = useAppEnv().ports
  const [now, setNow] = useState(() => timers.now())
  useEffect(() => {
    if (!counting) return
    let handle: unknown
    const tick = () => {
      setNow(timers.now())
      handle = timers.setTimeout(tick, TICK_MS)
    }
    tick()
    return () => timers.clearTimeout(handle)
  }, [counting, timers])
  return counting ? now : timers.now()
}

/** The table in the box the layout gives it, with the room's view, the person's preferences and the catalogue's words. */
export function TableStage() {
  const env = useAppEnv()
  const { i18n } = useLingui()
  const { view, state, prefs, run } = useRoomContext()
  const features = useFeatures()
  const box = useRef<HTMLDivElement>(null)
  const size = useBoxSize(box)
  const round = view === null ? null : currentRound(view)
  const now = useRoomClock(
    round !== null && (round.countdown !== null || round.timerEndsAt !== null),
  )
  const Center = features.find((feature) => feature.center !== undefined)?.center
  return (
    <div ref={box} data-testid="table" className="flex min-h-96 flex-col">
      {view === null ? null : (
        <Table
          view={tableView(view, state.ownVote)}
          now={now}
          size={size}
          preferences={tablePreferences(prefs, {
            dark: env.prefersDark(),
            reducedMotion: env.prefersReducedMotion(),
          })}
          messages={tableMessages(i18n.locale)}
          onIntent={(intent) => {
            const command = commandOf(intent, view)
            if (command !== null) void run(command)
          }}
          effects={NO_EFFECTS}
          {...(Center === undefined ? {} : { center: <Center /> })}
        />
      )}
    </div>
  )
}
