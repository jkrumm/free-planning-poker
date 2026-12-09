/** How the promise-shaped ports of the API (the room store, the history, the route APIs) run an Effect on the pool. */
import { Transactions } from 'basalt-server/effect'
import * as Effect from 'effect/Effect'
import type { Db } from './client.ts'

/** What a repository needs: the pool's Drizzle database and its ambient transactions. */
export type DbServices = Db | Transactions

/**
 * Runs an effect on the services the layer built. The signal interrupts it; a typed failure rejects with the error
 * itself, a defect with the defect.
 */
export type Run = <A, E>(
  effect: Effect.Effect<A, E, DbServices>,
  signal?: AbortSignal,
) => Promise<A>

/** The runner of the services in scope: call it while building the layer and hand it to the adapters. */
export const makeRun = Effect.gen(function* () {
  const services = yield* Effect.context<DbServices>()
  const run = Effect.runPromiseWith(services)
  const runner: Run = (effect, signal) => run(effect, signal === undefined ? undefined : { signal })
  return runner
})

/** What `work` writes commits together, and nothing of it when it fails: `Transactions.run` on the ambient service. */
export const transact = <A, E, R>(work: Effect.Effect<A, E, R>) =>
  Effect.gen(function* () {
    const transactions = yield* Transactions
    return yield* transactions.run(work)
  })
