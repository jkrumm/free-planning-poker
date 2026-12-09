/**
 * Two containers that start together run the migrations one after the other (docs/development.md, Image): both
 * finish, the journal holds each migration once, and nothing fails on a table that already exists.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test'
import { readdir } from 'node:fs/promises'
import { Effect, ManagedRuntime } from 'effect'
import { sql } from 'drizzle-orm'
import { startTestDatabase, type TestDatabase } from 'basalt-server/test'
import { Db, databaseLayer, migrateOnStart } from '../../src/db/client.ts'
import { rowsOf } from '../../src/db/sql.ts'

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
