/**
 * The traffic rows of `stat_daily` (docs/v9/ARCHITECTURE.md, Measurement): the Umami job replaces a day's `umami_*`
 * rows, and `readTraffic` joins them with v1's imported ones at the seam, v1's last imported day. On that day both
 * counted, v1 until the switch and Umami after it, so both are added; Umami's earlier days (the beta) are left out.
 */
import { and, eq, inArray, sql } from 'drizzle-orm'
import * as Effect from 'effect/Effect'
import { Transactions } from 'basalt-server/effect'
import type { TrafficBody, TrafficDays } from '@fpp/room-core/http'
import { Db } from './client.ts'
import { statDaily } from './schema.ts'
import { rowsOf } from './sql.ts'
import { addDays, daysFrom } from '../core/stat-calendar.ts'
import { METRIC, UMAMI_METRICS } from '../core/stat-metrics.ts'
import { ranked } from '../core/traffic.ts'
import type { StatRow } from './rollups.ts'

const LOCK_NAMESPACE = 1_718_775_904
/** Beside the rollup's 1 and the migrations' 2 (`client.ts`). */
const LOCK_UMAMI = 3

/** Replaces one day's Umami rows; `false` when another process holds the lock. */
export const replaceUmamiDay = (day: string, rows: readonly StatRow[]) =>
  Effect.gen(function* () {
    const transactions = yield* Transactions
    return yield* transactions.run(
      Effect.gen(function* () {
        const db = yield* Db
        const [lock] = rowsOf<{ locked: boolean }>(
          yield* db.execute(
            sql`SELECT pg_try_advisory_xact_lock(${LOCK_NAMESPACE}, ${LOCK_UMAMI}) AS locked`,
          ),
        )
        if (lock?.locked !== true) return false
        yield* db
          .delete(statDaily)
          .where(and(eq(statDaily.day, day), inArray(statDaily.metric, [...UMAMI_METRICS])))
        yield* db.insert(statDaily).values(rows.map((row) => ({ ...row, day })))
        return true
      }),
    )
  }).pipe(Effect.orDie)

/** The latest day Umami was read for. */
export const lastUmamiDay = Effect.gen(function* () {
  const db = yield* Db
  const [row] = rowsOf<{ day: string | null }>(
    yield* db.execute(
      sql`SELECT max(day)::text AS day FROM fpp.stat_daily WHERE metric = ${METRIC.umamiVisits}`,
    ),
  )
  return row?.day ?? undefined
}).pipe(Effect.orDie)

const list = (values: readonly string[]) =>
  sql.join(
    values.map((value) => sql`${value}`),
    sql`, `,
  )

const V1 = [
  METRIC.pageViews,
  METRIC.visits,
  METRIC.visitsByCountry,
  METRIC.visitsByDevice,
  METRIC.visitsBySource,
]

/** What `GET /api/stats/traffic` answers, without its envelope: the last `window` days that hold a figure. */
export const readTraffic = (window: TrafficDays) =>
  Effect.gen(function* () {
    const db = yield* Db
    // v1's last imported day: the import stores the user count on it.
    const [seam] = rowsOf<{ day: string | null }>(
      yield* db.execute(
        sql`SELECT max(day)::text AS day FROM fpp.stat_daily WHERE metric = ${METRIC.v1Users}`,
      ),
    )
    const switched = seam?.day ?? null
    const umami =
      switched === null
        ? sql`metric IN (${list(UMAMI_METRICS)})`
        : sql`metric IN (${list(UMAMI_METRICS)}) AND day >= ${switched}::date`
    const counted = sql`(metric IN (${list(V1)}) OR (${umami}))`
    const [bounds] = rowsOf<{ first: string | null; last: string | null; read: boolean | null }>(
      yield* db.execute(sql`
        SELECT min(day)::text AS first, max(day)::text AS last,
               bool_or(metric = ${METRIC.umamiVisits}) AS read
        FROM fpp.stat_daily WHERE ${counted}`),
    )
    const first = bounds?.first ?? null
    const last = bounds?.last ?? null
    const empty: Omit<TrafficBody, 'version' | 'computedAt'> = {
      days: { from: null, pageViews: [], visits: [] },
      switchedOn: null,
      countries: [],
      devices: [],
      sources: [],
      pages: [],
    }
    if (first === null || last === null) return empty
    const earliest = window === 'all' ? first : addDays(last, 1 - Number(window))
    const from = earliest < first ? first : earliest

    const rows = rowsOf<{ day: string; metric: string; dimension: string; value: unknown }>(
      yield* db.execute(sql`
        SELECT day::text AS day, metric, dimension, value FROM fpp.stat_daily
        WHERE ${counted} AND day >= ${from}::date`),
    )
    const views = new Map<string, number>()
    const visits = new Map<string, number>()
    const add = (map: Map<string, number>, key: string, value: number) =>
      map.set(key, (map.get(key) ?? 0) + value)
    const countries = new Map<string, number>()
    const devices = new Map<string, number>()
    const sources = new Map<string, number>()
    const pages = new Map<string, number>()
    for (const { day, metric, dimension, value: raw } of rows) {
      const value = Number(raw)
      if (metric === METRIC.pageViews || metric === METRIC.umamiPageViews) {
        add(views, day, value)
        add(pages, dimension, value)
      } else if (metric === METRIC.visits || metric === METRIC.umamiVisits) add(visits, day, value)
      else if (metric === METRIC.visitsByCountry || metric === METRIC.umamiVisitsByCountry)
        add(countries, dimension, value)
      else if (metric === METRIC.visitsByDevice || metric === METRIC.umamiVisitsByDevice)
        add(devices, dimension, value)
      else add(sources, dimension, value)
    }
    const days = daysFrom(from, last)
    return {
      days: {
        from,
        pageViews: days.map((day) => views.get(day) ?? 0),
        visits: days.map((day) => visits.get(day) ?? 0),
      },
      switchedOn: bounds?.read === true ? switched : null,
      countries: ranked(countries),
      devices: ranked(devices),
      sources: ranked(sources),
      pages: ranked(pages),
    } satisfies typeof empty
  }).pipe(Effect.orDie)
