import { and, asc, eq, inArray, sql } from 'drizzle-orm'
import * as Effect from 'effect/Effect'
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
 * Writes a live room's queue inside its caller's transaction (`transact`), which it does not open itself: each topic by its id, as the room holds it, and the removed ones
 * deleted while they are open and no round names them: a queued topic a seat removed, or an untitled one nobody revealed.
 * A removed topic that is closed keeps its row, as the room only let it leave its memory. `whole` says `topics` is the
 * room's whole queue and nothing is known of what was written before: an open untitled row it lacks left unseen. A topic
 * whose tracker reference another topic of the room already holds is stored without the reference, as the reference
 * is unique per room; its title and link stay.
 */
export const writeQueue = (args: {
  readonly roomId: number
  readonly topics: readonly QueueTopic[]
  readonly removed: readonly string[]
  readonly whole?: boolean
  /** Topics written before whose position alone changed. */
  readonly moved?: readonly { readonly id: string; readonly position: number }[]
}) =>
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
    if (args.moved !== undefined && args.moved.length > 0) {
      const places = sql.join(
        args.moved.map((entry) => sql`(${entry.id}::uuid, ${entry.position}::int)`),
        sql`, `,
      )
      yield* db.execute(sql`
        UPDATE fpp.topic t SET position = v.position
        FROM (VALUES ${places}) AS v (id, position)
        WHERE t.id = v.id AND t.room_id = ${args.roomId}`)
    }
    const list = (ids: readonly string[]) =>
      sql.join(
        ids.map((id) => sql`${id}`),
        sql`, `,
      )
    const gone = [
      ...(args.removed.length === 0 ? [] : [sql`t.id IN (${list(args.removed)})`]),
      ...(args.whole === true && args.topics.length > 0
        ? [
            sql`t.title = '' AND t.url IS NULL AND t.external_id IS NULL AND t.external_key IS NULL
                AND t.id NOT IN (${list(args.topics.map((entry) => entry.id))})`,
          ]
        : []),
    ]
    for (const which of gone) {
      yield* db.execute(sql`
        DELETE FROM fpp.topic t
        WHERE t.room_id = ${args.roomId} AND (${which}) AND t.state IN ('queued', 'active')
          AND NOT EXISTS (SELECT 1 FROM fpp.round r WHERE r.topic_id = t.id)`)
      // An open row that stays has rounds from before the room came back cold: it is closed, not resumed again.
      yield* db.execute(sql`
        UPDATE fpp.topic t SET state = 'done'
        WHERE t.room_id = ${args.roomId} AND (${which}) AND t.state = 'active'`)
    }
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
