/**
 * The retention counts of one kind of thing that is active on days (v1's users, v1's rooms), by the definitions of the
 * rollup job (`stat-metrics.ts`, `db/rollups.ts`) but over all of v1's history: the job knows a device by 13 months of
 * `visitor_day`, the dump holds every day v1 ever had, so a thing's first day is its first day in v1. Pure.
 */
import { addDays, mondayOf } from '../stat-calendar.ts'

export type RetentionCounts = {
  /** Things whose day is their second distinct day. */
  readonly returned: number
  /** Things with two or more distinct days up to the day, one of them in the 30 days ending on it. */
  readonly returning30d: number
  /** Distinct things from the ISO week's Monday to the day. */
  readonly wtd: number
  /** Of those, the things with a day before that Monday. */
  readonly wtdReturning: number
  /** Things active from the first of the day's month to the day, by the month of their first day; empty unless asked. */
  readonly cohorts: ReadonlyMap<string, number>
}

type Known = { days: number; first: string; last: string }

/**
 * Counts every day from `from` to `to` (a day without activity included) in one pass; `active` holds every day any
 * thing was active on, none before `from`. `cohortDays` names the days that also get the cohort counts.
 */
export function countRetention<T>(args: {
  active: ReadonlyMap<string, ReadonlySet<T>>
  from: string
  to: string
  cohortDays?: (day: string) => boolean
}): Map<string, RetentionCounts> {
  const known = new Map<T, Known>()
  const week = new Set<T>()
  const month = new Set<T>()
  let monday = ''
  let weekReturning = 0
  let monthOf = ''
  const out = new Map<string, RetentionCounts>()
  for (let day = args.from; day <= args.to; day = addDays(day, 1)) {
    if (mondayOf(day) !== monday) {
      monday = mondayOf(day)
      week.clear()
      weekReturning = 0
    }
    if (day.slice(0, 7) !== monthOf) {
      monthOf = day.slice(0, 7)
      month.clear()
    }
    let returned = 0
    for (const id of args.active.get(day) ?? []) {
      const before = known.get(id)
      if (!week.has(id)) {
        week.add(id)
        if (before !== undefined && before.first < monday) weekReturning += 1
      }
      month.add(id)
      if (before === undefined) {
        known.set(id, { days: 1, first: day, last: day })
        continue
      }
      if (before.days === 1) returned += 1
      before.days += 1
      before.last = day
    }
    const windowFrom = addDays(day, -29)
    let returning30d = 0
    for (const thing of known.values())
      if (thing.days >= 2 && thing.last >= windowFrom) returning30d += 1
    const cohorts = new Map<string, number>()
    if (args.cohortDays?.(day) === true)
      for (const id of month) {
        const cohort = known.get(id)?.first.slice(0, 7)
        if (cohort !== undefined) cohorts.set(cohort, (cohorts.get(cohort) ?? 0) + 1)
      }
    out.set(day, { returned, returning30d, wtd: week.size, wtdReturning: weekReturning, cohorts })
  }
  return out
}
