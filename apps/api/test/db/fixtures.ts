/**
 * Test-only repository reads and writes: the seed and the readbacks the server tests use. No route or job imports
 * this file, so a production path cannot reach it.
 */
import { asc, eq } from 'drizzle-orm'
import * as Effect from 'effect/Effect'
import { Db } from '../../src/db/client.ts'
import { listHistory, type RoundVoteRow } from '../../src/db/rounds.ts'
import { round, roundVote, statDaily, topic } from '../../src/db/schema.ts'

/** Writes a room's topics; returns the stored id and position of each. */
export const insertTopics = (args: {
  readonly roomId: number
  readonly topics: readonly Omit<typeof topic.$inferInsert, 'roomId'>[]
}) =>
  Effect.gen(function* () {
    const db = yield* Db
    return yield* db
      .insert(topic)
      .values(args.topics.map((input) => ({ ...input, roomId: args.roomId })))
      .returning({ id: topic.id, position: topic.position })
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

/** Writes one rollup value. */
export const insertDailyStat = (args: {
  readonly day: string
  readonly metric: string
  readonly dimension?: string
  readonly value: number
}) =>
  Effect.gen(function* () {
    const db = yield* Db
    yield* db.insert(statDaily).values({ ...args, dimension: args.dimension ?? '' })
  }).pipe(Effect.orDie)
