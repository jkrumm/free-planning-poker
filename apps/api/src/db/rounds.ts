import { asc, eq, sql } from 'drizzle-orm'
import * as Effect from 'effect/Effect'
import { Transactions } from 'basalt-server/effect'
import { Db } from './client.ts'
import { round, roundVote, topic } from './schema.ts'
import { rowsOf } from './sql.ts'
import type { TopicRow } from './topics.ts'

export type RoundRow = typeof round.$inferSelect
export type RoundVoteRow = typeof roundVote.$inferSelect
export type RoundInput = typeof round.$inferInsert
/** A seat is an index in the room, never a name. `value` is null for a card with no number. */
export type VoteInput = Omit<typeof roundVote.$inferInsert, 'roundId'>

/**
 * Inserts a revealed round and one row per voting seat in one transaction: all of it, or none. A round whose id is
 * already stored is left as it is, so a write retried after a lost answer stores it once.
 */
export const insertRound = (args: {
  readonly round: RoundInput
  readonly votes: readonly VoteInput[]
}) =>
  Effect.gen(function* () {
    const transactions = yield* Transactions
    yield* transactions.run(
      Effect.gen(function* () {
        const db = yield* Db
        const inserted = yield* db
          .insert(round)
          .values(args.round)
          .onConflictDoNothing({ target: round.id })
          .returning({ id: round.id })
        if (inserted.length === 0 || args.votes.length === 0) return
        yield* db
          .insert(roundVote)
          .values(args.votes.map((vote) => ({ ...vote, roundId: args.round.id })))
      }),
    )
  }).pipe(Effect.orDie)

/** Where a room's numbering stands: its highest round number, and the latest round of each topic asked for. */
export const roundCounters = (args: {
  readonly roomId: number
  readonly topicIds: readonly string[]
}) =>
  Effect.gen(function* () {
    const db = yield* Db
    const [highest] = rowsOf<{ no: number | string | null }>(
      yield* db.execute(sql`SELECT max(no) AS no FROM fpp.round WHERE room_id = ${args.roomId}`),
    )
    const latest = new Map<string, { id: string; attempt: number }>()
    if (args.topicIds.length > 0) {
      const ids = sql.join(
        args.topicIds.map((id) => sql`${id}`),
        sql`, `,
      )
      const rows = rowsOf<{ topic_id: string; id: string; attempt: number | string }>(
        yield* db.execute(sql`
        SELECT DISTINCT ON (topic_id) topic_id, id, attempt FROM fpp.round
        WHERE room_id = ${args.roomId} AND topic_id IN (${ids})
        ORDER BY topic_id, attempt DESC`),
      )
      for (const row of rows) latest.set(row.topic_id, { id: row.id, attempt: Number(row.attempt) })
    }
    return { no: Number(highest?.no ?? 0), latest }
  }).pipe(Effect.orDie)

export type TopicWithRounds = TopicRow & { rounds: (RoundRow & { votes: RoundVoteRow[] })[] }

export type TopicHistory = TopicRow & { rounds: RoundRow[] }

/**
 * A room's topics in queue order, each with its rounds (by number): what the history routes serve. It reads no vote,
 * so no single seat's card can leave through it.
 */
export const listHistory = (args: { readonly roomId: number }) =>
  Effect.gen(function* () {
    const db = yield* Db
    const [topics, rounds] = yield* Effect.all(
      [
        db
          .select()
          .from(topic)
          .where(eq(topic.roomId, args.roomId))
          .orderBy(asc(topic.position), asc(topic.createdAt), asc(topic.id)),
        db.select().from(round).where(eq(round.roomId, args.roomId)).orderBy(asc(round.no)),
      ],
      { concurrency: 'unbounded' },
    )
    const roundsOf = new Map<string, RoundRow[]>()
    for (const row of rounds) roundsOf.set(row.topicId, [...(roundsOf.get(row.topicId) ?? []), row])
    return topics.map((row) => ({ ...row, rounds: roundsOf.get(row.id) ?? [] }))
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
    for (const { vote } of votes)
      votesOf.set(vote.roundId, [...(votesOf.get(vote.roundId) ?? []), vote])
    return history.map((row) => ({
      ...row,
      rounds: row.rounds.map((entry) => ({ ...entry, votes: votesOf.get(entry.id) ?? [] })),
    }))
  }).pipe(Effect.orDie)
