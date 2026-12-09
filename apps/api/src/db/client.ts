/** The API's pool, transactions and migration lock, on basalt-server's Effect database. */
import { SERVICE } from '@fpp/telemetry/names'
import * as Effect from 'effect/Effect'
import {
  databaseLayer as packageDatabaseLayer,
  migrateOnStart as packageMigrate,
} from 'basalt-server/effect/db'

export { Db } from 'basalt-server/effect/db'

const APPLICATION_NAME = SERVICE.api

/** What a serving connection waits for, in milliseconds as text: a statement, a lock, a transaction left open. */
const SERVING_LIMITS = {
  statement_timeout: '10000',
  lock_timeout: '10000',
  idle_in_transaction_session_timeout: '60000',
}

export type PoolOptions = { readonly url: string; readonly max?: number }

/** The pool with the Drizzle database and the transactions on it. Nothing connects before the first query. */
export const databaseLayer = (options: PoolOptions) =>
  packageDatabaseLayer({
    url: options.url,
    max: options.max ?? 10,
    applicationName: APPLICATION_NAME,
    startupParameters: SERVING_LIMITS,
  })

/** The two-integer key of the migration lock: this application's namespace (the rollup's), then the job. */
const LOCK_NAMESPACE = 1_718_775_904
const LOCK_MIGRATE = 2

/**
 * Applies every migration in `migrationsFolder` that has not run yet, under an advisory lock, so two containers that
 * start together apply them one after the other and the second finds nothing left to do; the journal lives in schema
 * `fpp`.
 */
export const migrateOnStart = (options: {
  readonly url: string
  readonly migrationsFolder: string
}) =>
  packageMigrate({
    url: options.url,
    migrationsFolder: options.migrationsFolder,
    migrationsSchema: 'fpp',
    applicationName: APPLICATION_NAME,
    lockNamespace: LOCK_NAMESPACE,
    lockKey: LOCK_MIGRATE,
  })

/** `migrateOnStart` run to its end, for an entry point that holds no runtime yet (`main.ts`, `scripts/migrate.ts`). */
export const applyMigrations = (options: {
  readonly url: string
  readonly migrationsFolder: string
}) => Effect.runPromise(migrateOnStart(options))
