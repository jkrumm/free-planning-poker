/** v1's visits per day by country, device class and source group: aggregates only, no row per person. Pure. */
import { countryCode, deviceClass, sourceGroup, VISIT_GAP_MS } from '../traffic.ts'
import { utcDay } from '../visitor.ts'
import type { DayCounts, V1Data } from './v1-reader.ts'

export type V1Visits = {
  readonly total: Map<string, number>
  readonly countries: DayCounts
  readonly devices: DayCounts
  readonly sources: DayCounts
}

const add = (counts: DayCounts, day: string, key: string) => {
  const of = counts.get(day) ?? new Map<string, number>()
  counts.set(day, of.set(key, (of.get(key) ?? 0) + 1))
}

/** A visit belongs to the day it starts on and to the source of its first page view. */
export function countVisits(data: Pick<V1Data, 'users' | 'views'>): V1Visits {
  const visits: V1Visits = {
    total: new Map(),
    countries: new Map(),
    devices: new Map(),
    sources: new Map(),
  }
  for (const [id, views] of data.views) {
    const user = data.users.get(id)
    let last = -Infinity
    for (const view of views.toSorted((a, b) => a.at - b.at)) {
      const starts = view.at - last >= VISIT_GAP_MS
      last = view.at
      if (!starts) continue
      const day = utcDay(new Date(view.at))
      visits.total.set(day, (visits.total.get(day) ?? 0) + 1)
      add(visits.countries, day, countryCode(user?.country ?? null))
      add(visits.devices, day, deviceClass(user?.device ?? null))
      add(visits.sources, day, sourceGroup(view.source))
    }
  }
  return visits
}
