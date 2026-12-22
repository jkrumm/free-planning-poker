/**
 * The daily rollup (docs/v9/ARCHITECTURE.md, Server: the jobs). Every hour it rolls today into `stat_daily`; on the
 * first tick of a new UTC day it rolls yesterday once more, and after a stop it catches up on the days it missed. A day
 * is rolled in one transaction under an advisory lock, so while two containers overlap in a handoff only one works.
 * The tick that rolls yesterday for the last time records `fpp.day.closed`, and `fpp.day.low` when that day and the
 * working day before it were far below normal.
 */
import { ATTR, EVENT, JOB } from '@fpp/telemetry/names'
import type { ServerTelemetry } from '@fpp/telemetry/server'
import * as Effect from 'effect/Effect'
import { guarded, retryWhileDown } from '../db/resilience.ts'
import {
  type ComputeDay,
  type DayCounts,
  firstDayToRoll,
  readDayCounts,
  rollupActivation,
  rollupDay,
} from '../db/rollups.ts'
import {
  addDays,
  daysFrom,
  isCountedWorkingDay,
  previousCountedWorkingDay,
} from '../core/stat-calendar.ts'
import { ACTIVATION_DAYS } from '../core/stat-metrics.ts'
import { utcDay } from '../core/visitor.ts'
import { scheduledJob } from './job.ts'

const ROLLUP_EVERY = '1 hour'

/** A working day under either floor is far below normal. */
const LOW_DAY = { estimators: 19, rounds: 21 }

const isLow = (counts: DayCounts) =>
  counts.estimators < LOW_DAY.estimators || counts.rounds < LOW_DAY.rounds

export type RollupDeps = {
  readonly now: () => Date
  readonly record: ServerTelemetry['recordEvent']
  /** The computation of one day; the rollup's own unless a test brings another. */
  readonly compute?: ComputeDay
}

/** Records what the day that just ended brought. Only weekends and holidays may be low without saying so. */
const closeDay = (day: string, record: RollupDeps['record']) =>
  Effect.gen(function* () {
    const read = (of: string) => retryWhileDown(guarded(readDayCounts(of)))
    const counts = yield* read(day)
    if (counts === undefined) return
    const attrs = {
      [ATTR.DAY_ROOMS]: counts.rooms,
      [ATTR.DAY_ROUNDS]: counts.rounds,
      [ATTR.DAY_ESTIMATORS]: counts.estimators,
    }
    record(EVENT.DAY_CLOSED, attrs)
    if (!isCountedWorkingDay(day) || !isLow(counts)) return
    const before = yield* read(previousCountedWorkingDay(day))
    if (before !== undefined && isLow(before)) record(EVENT.DAY_LOW, attrs)
  })

/** One tick: the days it rolled, and whether it stopped because another process held the lock. */
export const rollupTick = (deps: RollupDeps) =>
  Effect.gen(function* () {
    const today = utcDay(deps.now())
    const first = yield* retryWhileDown(guarded(firstDayToRoll(today)))
    const rolled: string[] = []
    for (const day of daysFrom(first, today)) {
      const ran = yield* retryWhileDown(
        guarded(rollupDay(deps.compute === undefined ? { day } : { day, compute: deps.compute })),
      )
      if (!ran) return { days: rolled, contended: true }
      rolled.push(day)
    }
    // A room may activate after its day was rolled for the last time: that one figure is counted again for the days
    // whose window was still open on the last day rolled, so a stop across the day a window closes loses nothing.
    const filling = daysFrom(addDays(first, -ACTIVATION_DAYS), addDays(first, -1))
    if (!(yield* retryWhileDown(guarded(rollupActivation(filling)))))
      return { days: rolled, contended: true }
    // Today's row is written now, so no later tick rolls yesterday again: the day closes once.
    const yesterday = addDays(today, -1)
    if (rolled.includes(yesterday)) yield* closeDay(yesterday, deps.record)
    return { days: rolled, contended: false }
  })

/** Ticks at once, then every hour, until its scope closes. A failed tick is reported and the next runs anyway. */
export const rollupJob = (deps: RollupDeps & { readonly failed: (error: unknown) => void }) =>
  scheduledJob({
    name: JOB.ROLLUP,
    every: ROLLUP_EVERY,
    run: rollupTick(deps),
    failed: deps.failed,
  })
