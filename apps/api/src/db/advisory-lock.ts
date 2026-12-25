/**
 * This application's advisory locks. A lock's key is two integers, the namespace and the job's id; two containers
 * overlap in a deploy, so a number never changes.
 */
import { sql } from 'drizzle-orm'
import * as Effect from 'effect/Effect'
import { Transactions } from 'basalt-server/effect'
import { Db } from 'basalt-server/effect/db'
import { rowsOf } from './sql.ts'

export const LOCK_NAMESPACE = 1_718_775_904
export const LOCK_ID = { rollup: 1, migrate: 2, umami: 3 } as const

/**
 * Runs `work` in one transaction under the job's advisory lock, so that two API containers overlapping in a handoff do
 * not both work: the one that cannot take the lock returns `false` at once and does nothing.
 */
export const underLock = <E, R>(id: number, work: Effect.Effect<void, E, R>) =>
  Effect.gen(function* () {
    const transactions = yield* Transactions
    return yield* transactions.run(
      Effect.gen(function* () {
        const db = yield* Db
        const [lock] = rowsOf<{ locked: boolean }>(
          yield* db.execute(
            sql`SELECT pg_try_advisory_xact_lock(${LOCK_NAMESPACE}, ${id}) AS locked`,
          ),
        )
        if (lock?.locked !== true) return false
        yield* work
        return true
      }),
    )
  }).pipe(Effect.orDie)
