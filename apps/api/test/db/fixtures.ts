/**
 * Test-only repository reads and writes: the seed and the readbacks the server tests use. No route or job imports
 * this file, so a production path cannot reach it.
 */
import { and, asc, eq, sql } from 'drizzle-orm'
import * as Effect from 'effect/Effect'
import { Transactions } from 'basalt-server/effect'
import { Db } from '../../src/db/client.ts'
import { findRoom } from '../../src/db/rooms.ts'
import { listHistory, type RoundVoteRow } from '../../src/db/rounds.ts'
import { loadOpenTopics, type TopicInput } from '../../src/db/topics.ts'
import { round, roundVote, statDaily, topic } from '../../src/db/schema.ts'
import { rowsOf } from '../../src/db/sql.ts'

/** A room as a cold start sees it: the row and its open topics (queued or active), without a live snapshot. */
export const loadRoom = (roomId: number) =>
  Effect.gen(function* () {
    const row = yield* findRoom(roomId)
    if (!row) return null
    return { room: row, openTopics: yield* loadOpenTopics({ roomId }) }
  })

/**
 * Writes a room's topics with their order, in one transaction. A topic whose id exists is updated. A new one whose
 * tracker reference (room, provider, site, and the tracker's id or else its key) is already in the room updates that
 * topic instead of adding one, keeping its place and state, so the same import can run twice. Returns the stored id
 * and position of each input, in order.
 */
export const upsertTopics = (args: {
  readonly roomId: number
  readonly topics: readonly TopicInput[]
}) =>
  Effect.gen(function* () {
    const transactions = yield* Transactions
    return yield* transactions.run(
      Effect.gen(function* () {
        const db = yield* Db
        const stored: { id: string; position: number }[] = []
        for (const input of args.topics) {
          const [updated] = yield* db
            .update(topic)
            .set({
              position: input.position,
              title: input.title,
              url: input.url,
              source: input.source,
              externalId: input.externalId,
              externalKey: input.externalKey,
              externalSite: input.externalSite,
              state: input.state,
            })
            .where(and(eq(topic.id, input.id), eq(topic.roomId, args.roomId)))
            .returning({ id: topic.id, position: topic.position })
          if (updated) {
            stored.push(updated)
            continue
          }
          const rows = rowsOf<{ id: string; position: number }>(
            yield* db.execute(sql`
          INSERT INTO fpp.topic
            (id, room_id, position, title, url, source, external_id, external_key, external_site, state)
          VALUES (${input.id}, ${args.roomId}, ${input.position}, ${input.title ?? ''}, ${input.url ?? null},
                  ${input.source ?? null}, ${input.externalId ?? null}, ${input.externalKey ?? null},
                  ${input.externalSite ?? null}, ${input.state ?? 'queued'})
          ON CONFLICT (room_id, coalesce(source, ''), coalesce(external_site, ''), coalesce(external_id, external_key))
            WHERE coalesce(external_id, external_key) IS NOT NULL
          DO UPDATE SET title = CASE WHEN EXCLUDED.title = '' THEN fpp.topic.title ELSE EXCLUDED.title END,
                        url = coalesce(EXCLUDED.url, fpp.topic.url),
                        external_key = coalesce(EXCLUDED.external_key, fpp.topic.external_key)
          RETURNING id, position`),
          )
          const row = rows[0]
          if (!row) return yield* Effect.die(new Error('topic upsert returned no row'))
          // oxlint-disable-next-line typescript/no-unnecessary-type-conversion -- a raw SQL row: the driver may hand a number back as a string
          stored.push({ id: row.id, position: Number(row.position) })
        }
        return stored
      }),
    )
  }).pipe(Effect.orDie)

/** A room's topics in queue order, each with its rounds (by number) and their votes (by seat). */
export const listTopics = (args: { readonly roomId: number }) =>
  Effect.gen(function* () {
    const db = yield* Db
    const [history, votes] = yield* Effect.all(
      [
        listHistory(args),
        db
          .select({ vote: roundVote })
          .from(roundVote)
          .innerJoin(round, eq(round.id, roundVote.roundId))
          .where(eq(round.roomId, args.roomId))
          .orderBy(asc(roundVote.seat)),
      ],
      { concurrency: 'unbounded' },
    )
    const votesOf = new Map<string, RoundVoteRow[]>()
    for (const { vote } of votes) {
      const seen = votesOf.get(vote.roundId)
      if (seen === undefined) votesOf.set(vote.roundId, [vote])
      else seen.push(vote)
    }
    return history.map((row) => ({
      ...row,
      rounds: row.rounds.map((entry) => ({ ...entry, votes: votesOf.get(entry.id) ?? [] })),
    }))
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
