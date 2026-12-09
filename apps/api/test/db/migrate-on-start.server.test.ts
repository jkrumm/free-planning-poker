/**
 * Two containers that start together run the migrations one after the other (docs/development.md, Image): both
 * finish, the journal holds each migration once, and nothing fails on a table that already exists.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import { Effect, ManagedRuntime } from 'effect'
import { sql } from 'drizzle-orm'
import { startTestDatabase, type TestDatabase } from 'basalt-server/test'
import { Db, databaseLayer, migrateOnStart } from '../../src/db/client.ts'
import { rowsOf } from '../../src/db/sql.ts'
import { connect } from '../db.ts'

const MIGRATIONS = new URL('../../drizzle', import.meta.url).pathname

let cluster: TestDatabase

beforeAll(async () => {
  cluster = await startTestDatabase()
}, 60_000)

afterAll(async () => {
  await cluster?.stop()
})

test('eight starts at once apply every migration once', async () => {
  const starts = Array.from({ length: 8 }, () =>
    Effect.runPromise(migrateOnStart({ url: cluster.url, migrationsFolder: MIGRATIONS })),
  )
  expect((await Promise.allSettled(starts)).map((start) => start.status)).toEqual(
    Array.from({ length: 8 }, () => 'fulfilled'),
  )
  const runtime = ManagedRuntime.make(databaseLayer({ url: cluster.url, max: 1 }))
  try {
    const result = await runtime.runPromise(
      Effect.gen(function* () {
        const db = yield* Db
        return yield* db.execute(sql`SELECT count(*) AS n FROM fpp.__drizzle_migrations`)
      }),
    )
    const rows = rowsOf<{ n: string }>(result)
    const folders = (await readdir(MIGRATIONS, { withFileTypes: true })).filter((entry) =>
      entry.isDirectory(),
    )
    expect(Number(rows[0]?.n)).toBe(folders.length)
  } finally {
    await runtime.dispose()
  }
}, 60_000)

/** The journal as drizzle 0.31 wrote it: `id`, the SHA-256 of the migration file and its `when` as `created_at`. */
const LEGACY_JOURNAL = `CREATE TABLE fpp.__drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at bigint)`

test('a database whose journal drizzle 0.31 wrote is recognised: nothing is applied twice', async () => {
  const database = await startTestDatabase()
  const client = connect(database.url, { max: 1 })
  try {
    const folders = (await readdir(MIGRATIONS, { withFileTypes: true }))
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .toSorted()
    const run = (statement: string) => client.db.execute(sql.raw(statement))
    // The state of a database the previous release started: the schema from the migrations' SQL, and its journal.
    for (const folder of folders) {
      const text = await readFile(`${MIGRATIONS}/${folder}/migration.sql`, 'utf8')
      if (folder === folders[0]) await run('CREATE SCHEMA IF NOT EXISTS fpp')
      for (const statement of text.split('--> statement-breakpoint')) await run(statement)
      if (folder === folders[0]) await run(LEGACY_JOURNAL)
      const [, y, mo, d, h, mi, s] =
        /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})_/.exec(folder) ?? []
      const when = Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(s))
      const hash = createHash('sha256').update(text).digest('hex')
      await run(
        `INSERT INTO fpp.__drizzle_migrations (hash, created_at) VALUES ('${hash}', ${when})`,
      )
    }
    const tables = async () =>
      rowsOf<{ table_name: string }>(
        await client.db.execute(
          sql`SELECT table_name FROM information_schema.tables WHERE table_schema = 'fpp' ORDER BY 1`,
        ),
      ).map((row) => row.table_name)
    const before = await tables()

    await Effect.runPromise(migrateOnStart({ url: database.url, migrationsFolder: MIGRATIONS }))

    expect(await tables()).toEqual(before)
    const journal = rowsOf<{ n: string }>(
      await client.db.execute(sql`SELECT count(*) AS n FROM fpp.__drizzle_migrations`),
    )
    expect(Number(journal[0]?.n)).toBe(folders.length)
  } finally {
    await client.close()
    await database.stop()
  }
}, 60_000)
