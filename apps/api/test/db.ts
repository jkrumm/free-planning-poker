/** A private Postgres with the migrations applied and a runtime on the API's pool, for the server tier. */
import type { Transactions } from 'basalt-server/effect'
import { startTestDatabase } from 'basalt-server/test'
import type { SQL } from 'drizzle-orm'
import { Effect, ManagedRuntime } from 'effect'
import { Db, databaseLayer, migrateOnStart } from '../src/db/client.ts'

export const MIGRATIONS = new URL('../drizzle', import.meta.url).pathname

/** A pool of the API's own layer on a database, for a test's queries and its calls of the repositories. */
export type DbClient = {
  readonly url: string
  /** Runs an effect of the repositories on the pool. */
  readonly run: <A, E>(effect: Effect.Effect<A, E, Db | Transactions>) => Promise<A>
  /** A raw statement; `rows` is the answer (a bigint arrives as a bigint, jsonb parsed). */
  readonly db: {
    readonly execute: (statement: SQL) => Promise<{ readonly rows: readonly unknown[] }>
  }
  /** Closes the pool. */
  readonly close: () => Promise<void>
}

/** A pool on `url`, which is migrated already (or is to be, by the caller). */
export function connect(url: string, options: { readonly max?: number } = {}): DbClient {
  const runtime = ManagedRuntime.make(databaseLayer({ url, max: options.max ?? 4 }))
  const run: DbClient['run'] = (effect) => runtime.runPromise(effect)
  return {
    url,
    run,
    db: {
      execute: (statement) =>
        run(
          Effect.gen(function* () {
            const db = yield* Db
            return yield* db.execute(statement)
          }),
        ),
    },
    close: () => runtime.dispose(),
  }
}

/** Applies the migrations of the API to `url` and returns a pool on it. */
export async function prepare(
  url: string,
  options: { readonly max?: number } = {},
): Promise<DbClient> {
  await Effect.runPromise(migrateOnStart({ url, migrationsFolder: MIGRATIONS }))
  return connect(url, options)
}

export type TestDb = DbClient & {
  /** Drops the database; the test's `afterAll`. */
  readonly stop: () => Promise<void>
}

/** `beforeAll` with a timeout of 60 s: it starts the cluster of the run, creates a database and migrates it. */
export async function startDb(options: { readonly max?: number } = {}): Promise<TestDb> {
  const database = await startTestDatabase()
  const client = await prepare(database.url, options)
  return {
    ...client,
    stop: async () => {
      await client.close()
      await database.stop()
    },
  }
}
