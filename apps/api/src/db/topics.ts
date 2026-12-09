import { and, asc, eq, inArray, sql } from 'drizzle-orm'
import * as Effect from 'effect/Effect'
import { Transactions } from 'basalt-server/effect'
import { Db } from './client.ts'
import { topic } from './schema.ts'
import { rowsOf } from './sql.ts'

export type TopicRow = typeof topic.$inferSelect
export type TopicState = TopicRow['state']

/**
 * One topic of a queue. The id is a UUID v7 minted by the application. A field left out keeps its stored value on an
 * update and is empty on an insert; `null` clears it.
 */
export type TopicInput = {
  readonly id: string
  readonly position: number
  readonly title?: string
  readonly url?: string | null
  /** The tracker reference: provider, the tracker's stable id, the display key, and the site or workspace. */
  readonly source?: string | null
  readonly externalId?: string | null
  readonly externalKey?: string | null
  readonly externalSite?: string | null
  readonly state?: TopicState
}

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

/** One topic of a live room's queue, written through as it is now. */
export type QueueTopic = {
  readonly id: string
  readonly position: number
  readonly title: string
  readonly url: string | null
  readonly source: string | null
  readonly externalId: string | null
  readonly externalKey: string | null
  readonly externalSite: string | null
  readonly state: TopicState
}

const refKey = (
  entry: Pick<QueueTopic, 'source' | 'externalSite' | 'externalId' | 'externalKey'>,
) => {
  const ref = entry.externalId ?? entry.externalKey
  return ref === null ? null : `${entry.source ?? ''}|${entry.externalSite ?? ''}|${ref}`
}

/**
 * Writes a live room's queue in one transaction: each topic by its id, as the room holds it, and the removed ones
 * deleted. Only a queued topic that no round names can be removed, which is the only kind a room removes. A topic
 * whose tracker reference another topic of the room already holds is stored without the reference, as the reference
 * is unique per room; its title and link stay.
 */
export const writeQueue = (args: {
  readonly roomId: number
  readonly topics: readonly QueueTopic[]
  readonly removed: readonly string[]
}) =>
  Effect.gen(function* () {
    const transactions = yield* Transactions
    yield* transactions.run(
      Effect.gen(function* () {
        const db = yield* Db
        const held = rowsOf<{ id: string; ref: string }>(
          yield* db.execute(sql`
        SELECT id, coalesce(source, '') || '|' || coalesce(external_site, '') || '|' ||
               coalesce(external_id, external_key) AS ref
        FROM fpp.topic
        WHERE room_id = ${args.roomId} AND coalesce(external_id, external_key) IS NOT NULL`),
        )
        const holder = new Map(held.map((row) => [row.ref, row.id]))
        for (const entry of args.topics) {
          const key = refKey(entry)
          const taken = key !== null && (holder.get(key) ?? entry.id) !== entry.id
          if (key !== null && !taken) holder.set(key, entry.id)
          const ref = taken
            ? { source: null, externalId: null, externalKey: null, externalSite: null }
            : entry
          yield* db.execute(sql`
        INSERT INTO fpp.topic
          (id, room_id, position, title, url, source, external_id, external_key, external_site, state)
        VALUES (${entry.id}, ${args.roomId}, ${entry.position}, ${entry.title}, ${entry.url},
                ${ref.source}, ${ref.externalId}, ${ref.externalKey}, ${ref.externalSite}, ${entry.state})
        ON CONFLICT (id) DO UPDATE
          SET position = EXCLUDED.position, title = EXCLUDED.title, url = EXCLUDED.url,
              source = EXCLUDED.source, external_id = EXCLUDED.external_id,
              external_key = EXCLUDED.external_key, external_site = EXCLUDED.external_site,
              state = EXCLUDED.state
          WHERE fpp.topic.room_id = EXCLUDED.room_id`)
        }
        if (args.removed.length === 0) return
        const ids = sql.join(
          args.removed.map((id) => sql`${id}`),
          sql`, `,
        )
        yield* db.execute(sql`
      DELETE FROM fpp.topic t
      WHERE t.room_id = ${args.roomId} AND t.id IN (${ids}) AND t.state = 'queued'
        AND NOT EXISTS (SELECT 1 FROM fpp.round r WHERE r.topic_id = t.id)`)
      }),
    )
  }).pipe(Effect.orDie)

/** Records the value a team settled on for a topic. A `null` value is a card with no number (`?`, break). */
export const recordDecision = (args: {
  readonly roomId: number
  readonly topicId: string
  readonly finalLabel: string
  readonly finalValue: number | null
  readonly decidedBy: string
  readonly decidedAt: Date
}) =>
  Effect.gen(function* () {
    const db = yield* Db
    const rows = yield* db
      .update(topic)
      .set({
        finalLabel: args.finalLabel,
        finalValue: args.finalValue,
        decidedBy: args.decidedBy,
        decidedAt: args.decidedAt,
      })
      .where(and(eq(topic.id, args.topicId), eq(topic.roomId, args.roomId)))
      .returning({ id: topic.id })
    return rows.length > 0
  }).pipe(Effect.orDie)

/** The room's queue as a cold start needs it: topics still `queued` or `active`, in order. */
export const loadOpenTopics = (args: { readonly roomId: number }) =>
  Effect.gen(function* () {
    const db = yield* Db
    return yield* db
      .select()
      .from(topic)
      .where(and(eq(topic.roomId, args.roomId), inArray(topic.state, ['queued', 'active'])))
      .orderBy(asc(topic.position), asc(topic.createdAt), asc(topic.id))
  }).pipe(Effect.orDie)
