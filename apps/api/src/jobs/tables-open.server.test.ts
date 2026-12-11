import { afterAll, beforeAll, expect, test } from 'bun:test'
import { sql } from 'drizzle-orm'
import { startDb, type TestDb } from '../../test/db.ts'
import { rowsOf } from '../db/sql.ts'
import { METRIC } from '../core/stat-metrics.ts'
import { sampleTablesOpen, type TablesOpenDeps } from './tables-open.ts'

let client: TestDb

beforeAll(async () => {
  client = await startDb({ max: 2 })
}, 60_000)

afterAll(async () => {
  await client?.stop()
})

test('a later run of the same sample records the day and the count it finds then', async () => {
  let now = new Date('2026-12-10T23:59:00Z')
  let open = 3
  const failures: unknown[] = []
  const deps: TablesOpenDeps = {
    now: () => now,
    tablesOpen: () => open,
    failed: (error) => {
      failures.push(error)
    },
  }
  // The job repeats one Effect value, so the sample is built once and run twice, as it is in production.
  const sample = sampleTablesOpen(deps)

  await client.run(sample)
  now = new Date('2026-12-11T00:04:00Z')
  open = 9
  await client.run(sample)

  const rows = rowsOf<{ day: string; value: number }>(
    await client.db.execute(sql`
      SELECT day::text AS day, value FROM fpp.stat_daily WHERE metric = ${METRIC.tablesOpenPeak} ORDER BY day`),
  )
  expect(rows).toEqual([
    { day: '2026-12-10', value: 3 },
    { day: '2026-12-11', value: 9 },
  ])
  expect(failures).toEqual([])
})
