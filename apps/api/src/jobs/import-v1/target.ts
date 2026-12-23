/**
 * The importer's reads and writes on Postgres: effects on the pool's `Db`, as the repositories of `src/db` are.
 * Every write is keyed so that a second run finds its rows and adds none: rooms by v1's id, addresses by the address,
 * topics and rounds by their stable ids, `visitor_day` by its key, and `stat_daily` rows by theirs, rewritten only
 * where the value differs.
 */
import { sql, type SQL } from 'drizzle-orm'
import * as Effect from 'effect/Effect'
import { Db } from '../../db/client.ts'
import { NAME_HOLD, NUMBER_HOLD, V1_NAME_HOLD, VISITOR_DAY_RETENTION } from '../../core/holds.ts'
import { room, statDaily, topic } from '../../db/schema.ts'
import { at, interval, jsonb, rowsOf } from '../../db/sql.ts'
import { recordEstimatingDays } from '../../db/visitors.ts'
import {
  V1_DECK,
  type PlannedRoom,
  type PlannedRound,
  type PlannedSlug,
  type PlannedStat,
} from '../../core/import-v1/plan.ts'

/** The tables the import writes, and the one it must leave alone (`round_vote`: v1 kept no vote per seat). */
export const TARGET_TABLES = [
  'room',
  'room_slug',
  'topic',
  'round',
  'round_vote',
  'visitor_day',
  'stat_daily',
] as const
export type TargetTable = (typeof TARGET_TABLES)[number]

const list = (values: readonly (string | number)[]): SQL =>
  sql.join(
    values.map((value) => sql`${value}`),
    sql`, `,
  )

/** What a replace import empties, children before parents: every table of the schema but the drizzle journal. */
export const WIPE_ORDER = [
  'room_snapshot',
  'round_vote',
  'round',
  'topic',
  'room_slug',
  'room',
  'visitor_day',
  'stat_daily',
] as const
export type WipedTable = (typeof WIPE_ORDER)[number]

/** Deletes every row of every table in `WIPE_ORDER`; returns how many each held. Run it inside the transaction that imports. */
export const wipeAll = Effect.gen(function* () {
  const db = yield* Db
  const deleted = {} as Record<WipedTable, number>
  for (const table of WIPE_ORDER) {
    const [row] = rowsOf<{ n: string | number }>(
      yield* db.execute(
        sql`WITH gone AS (DELETE FROM ${sql.raw(`fpp.${table}`)} RETURNING 1) SELECT count(*) AS n FROM gone`,
      ),
    )
    deleted[table] = Number(row?.n ?? 0)
  }
  return deleted
}).pipe(Effect.orDie)

/** Rows per table now. */
export const countRows = Effect.gen(function* () {
  const db = yield* Db
  const counts = {} as Record<TargetTable, number>
  for (const table of TARGET_TABLES) {
    const [row] = rowsOf<{ n: string | number }>(
      yield* db.execute(sql`SELECT count(*) AS n FROM ${sql.raw(`fpp.${table}`)}`),
    )
    counts[table] = Number(row?.n ?? 0)
  }
  return counts
}).pipe(Effect.orDie)

/** Rooms of another origin than v1: a target that holds any is refused unless the caller says otherwise. */
export const otherOriginRooms = Effect.gen(function* () {
  const db = yield* Db
  const [row] = rowsOf<{ n: string | number }>(
    yield* db.execute(sql`SELECT count(*) AS n FROM fpp.room WHERE origin <> 'v1'`),
  )
  return Number(row?.n ?? 0)
}).pipe(Effect.orDie)

/** The first day `visitor_day` keeps at `now`: the sweep deletes the days before it (`deleteEstimatingDaysBefore`). */
export const retainedFrom = (now: Date) =>
  Effect.gen(function* () {
    const db = yield* Db
    const [row] = rowsOf<{ day: string }>(
      yield* db.execute(
        sql`SELECT ((${at(now)} AT TIME ZONE 'UTC')::date - ${interval(VISITOR_DAY_RETENTION)})::date::text AS day`,
      ),
    )
    if (row === undefined) return yield* Effect.die(new Error('no retention day'))
    return row.day
  }).pipe(Effect.orDie)

/** Of these ids, the rooms that exist with another origin than v1. */
export const foreignRoomIds = (ids: readonly number[]) =>
  Effect.gen(function* () {
    if (ids.length === 0) return new Set<number>()
    const db = yield* Db
    const rows = rowsOf<{ id: string | number }>(
      yield* db.execute(sql`SELECT id FROM fpp.room WHERE origin <> 'v1' AND id IN (${list(ids)})`),
    )
    return new Set(rows.map((row) => Number(row.id)))
  }).pipe(Effect.orDie)

/** Of these addresses, the ones a room holds, with that room. */
export const heldAddresses = (slugs: readonly string[]) =>
  Effect.gen(function* () {
    if (slugs.length === 0) return new Map<string, number>()
    const db = yield* Db
    const rows = rowsOf<{ slug: string; room_id: string | number }>(
      yield* db.execute(
        sql`SELECT slug, room_id FROM fpp.room_slug WHERE slug IN (${list(slugs)})`,
      ),
    )
    return new Map(rows.map((row) => [row.slug, Number(row.room_id)] as const))
  }).pipe(Effect.orDie)

/** Writes rooms with v1's ids; returns how many were new. */
export const insertRooms = (rooms: readonly PlannedRoom[]) =>
  Effect.gen(function* () {
    if (rooms.length === 0) return 0
    const db = yield* Db
    const rows = yield* db
      .insert(room)
      .values(rooms.map((r) => ({ ...r, origin: 'v1' as const })))
      .onConflictDoNothing({ target: room.id })
      .returning({ id: room.id })
    return rows.length
  }).pipe(Effect.orDie)

/**
 * Writes addresses, each released at the room's last use plus the hold of its kind (`holds.ts`), one that was a v1
 * name no earlier than `V1_NAME_HOLD` after the import; returns how many were new.
 */
export const insertAddresses = (slugs: readonly PlannedSlug[], importedAt: Date) =>
  Effect.gen(function* () {
    if (slugs.length === 0) return 0
    const db = yield* Db
    const values = sql.join(
      slugs.map((s) => {
        const used = sql`${at(s.lastUsedAt)} + ${interval(s.kind === 'number' ? NUMBER_HOLD : NAME_HOLD)}`
        const release = s.v1Name
          ? sql`GREATEST(${used}, ${at(importedAt)} + ${interval(V1_NAME_HOLD)})`
          : used
        return sql`(${s.slug}, ${s.roomId}, ${s.kind}, ${s.primary}, ${release})`
      }),
      sql`, `,
    )
    const rows = rowsOf<{ slug: string }>(
      yield* db.execute(sql`
        INSERT INTO fpp.room_slug (slug, room_id, kind, is_primary, release_at) VALUES ${values}
        ON CONFLICT (slug) DO NOTHING RETURNING slug`),
    )
    return rows.length
  }).pipe(Effect.orDie)

/** Writes one untitled, finished topic per round; returns how many were new. */
export const insertTopics = (rounds: readonly PlannedRound[]) =>
  Effect.gen(function* () {
    if (rounds.length === 0) return 0
    const db = yield* Db
    const rows = yield* db
      .insert(topic)
      .values(
        rounds.map((r) => ({
          id: r.topicId,
          roomId: r.roomId,
          position: r.no,
          title: '',
          state: 'done' as const,
          createdAt: r.startedAt,
        })),
      )
      .onConflictDoNothing({ target: topic.id })
      .returning({ id: topic.id })
    return rows.length
  }).pipe(Effect.orDie)

/**
 * Writes the rounds with v1's summary and no distribution. jsonb goes in as JSON text cast in the statement (`jsonb()` of `src/db/sql.ts`), so it is stored as
 * the object it is (`src/db/AGENTS.md`). Returns how many were new.
 */
export const insertRounds = (rounds: readonly PlannedRound[]) =>
  Effect.gen(function* () {
    if (rounds.length === 0) return 0
    const db = yield* Db
    const deck = { id: V1_DECK }
    const values = sql.join(
      rounds.map(
        (r) =>
          sql`(${r.id}, ${r.roomId}, ${r.topicId}, ${r.no}, 1, ${jsonb(deck)}, ${at(r.startedAt)}, ${at(
            r.revealedAt,
          )}, ${r.players}, ${r.spectators}, '[]'::jsonb, ${r.consensus}, ${r.autoReveal}, ${
            r.summary === null ? null : jsonb(r.summary)
          })`,
      ),
      sql`, `,
    )
    const rows = rowsOf<{ id: string }>(
      yield* db.execute(sql`
        INSERT INTO fpp.round (id, room_id, topic_id, no, attempt, deck, started_at, revealed_at, players, spectators,
                               distribution, consensus, auto_reveal, summary)
        VALUES ${values}
        ON CONFLICT (id) DO NOTHING RETURNING id`),
    )
    return rows.length
  }).pipe(Effect.orDie)

/** Writes estimating days as the API records them; returns how many were new. */
export const insertVisitorDays = recordEstimatingDays

/** Writes daily rows, rewriting a row only where its value differs; returns how many changed. */
export const upsertStats = (stats: readonly PlannedStat[]) =>
  Effect.gen(function* () {
    if (stats.length === 0) return 0
    const db = yield* Db
    const rows = yield* db
      .insert(statDaily)
      .values([...stats])
      .onConflictDoUpdate({
        target: [statDaily.day, statDaily.metric, statDaily.dimension],
        set: { value: sql`excluded.value` },
        setWhere: sql`${statDaily.value} IS DISTINCT FROM excluded.value`,
      })
      .returning({ day: statDaily.day })
    return rows.length
  }).pipe(Effect.orDie)

/** New v9 rooms take ids after v1's: the identity moves past the highest id, never back. */
export const advanceRoomIds = Effect.gen(function* () {
  const db = yield* Db
  yield* db.execute(sql`
    SELECT setval(seq, GREATEST((SELECT coalesce(max(id), 1) FROM fpp.room), coalesce(pg_sequence_last_value(seq::regclass), 1)))
    FROM (SELECT pg_get_serial_sequence('fpp."room"', 'id') AS seq) s`)
}).pipe(Effect.orDie)
