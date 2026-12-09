import * as Effect from 'effect/Effect'
import { sql } from 'drizzle-orm'
import { Db } from './client.ts'
import { VISITOR_DAY_RETENTION } from '../core/holds.ts'
import { statDaily, visitorDay } from './schema.ts'
import { at, interval, rowsOf } from './sql.ts'

/** Records that a device estimated on a day; a repeat is ignored. Returns whether a row was added. */
export const recordEstimatingDay = (args: { readonly day: string; readonly visitor: Uint8Array }) =>
  Effect.map(recordEstimatingDays([args]), (added) => added > 0)

/** Records many estimating days in one statement, as `recordEstimatingDay` records one; returns how many were added. */
export const recordEstimatingDays = (
  days: readonly { readonly day: string; readonly visitor: Uint8Array }[],
) =>
  Effect.gen(function* () {
    if (days.length === 0) return 0
    const db = yield* Db
    const rows = yield* db
      .insert(visitorDay)
      .values(days.map((entry) => ({ day: entry.day, visitor: entry.visitor })))
      .onConflictDoNothing()
      .returning({ day: visitorDay.day })
    return rows.length
  }).pipe(Effect.orDie)

/** Deletes estimating days older than 13 months, the one scheduled deletion; returns how many. */
export const deleteEstimatingDaysBefore = (args: { readonly now: Date }) =>
  Effect.gen(function* () {
    const db = yield* Db
    const rows = rowsOf<{ day: string }>(
      yield* db.execute(sql`
      DELETE FROM fpp.visitor_day
      WHERE day < (${at(args.now)} AT TIME ZONE 'UTC')::date - ${interval(VISITOR_DAY_RETENTION)}
      RETURNING day`),
    )
    return rows.length
  }).pipe(Effect.orDie)

/** Writes one rollup value; a rerun of the rollup for the same day and metric replaces it. */
export const upsertDailyStat = (args: {
  readonly day: string
  readonly metric: string
  readonly dimension?: string
  readonly value: number
}) =>
  Effect.gen(function* () {
    const db = yield* Db
    const dimension = args.dimension ?? ''
    yield* db
      .insert(statDaily)
      .values({ day: args.day, metric: args.metric, dimension, value: args.value })
      .onConflictDoUpdate({
        target: [statDaily.day, statDaily.metric, statDaily.dimension],
        set: { value: args.value },
      })
  }).pipe(Effect.orDie)
