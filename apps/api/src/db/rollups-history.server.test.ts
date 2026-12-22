import { afterAll, beforeAll, expect, test } from 'bun:test'
import { sql } from 'drizzle-orm'
import { startDb, type TestDb } from '../../test/db.ts'
import { addDays } from '../core/stat-calendar.ts'
import { postgresStats } from '../app/stats.ts'
import { readHistory } from './rollups.ts'

/** Today, and a series of 1,060 days ending on it: 2023-07-17 (a Monday) to 2026-06-10 (a Wednesday). */
const LAST = '2026-06-10'
const DAYS = 1060
const FROM = addDays(LAST, 1 - DAYS)

let client: TestDb

beforeAll(async () => {
  client = await startDb({ max: 4 })
}, 60_000)

afterAll(async () => {
  await client?.stop()
})

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0)

/**
 * The rows the job writes, by formula over the day's index from FROM, plus one estimators_new row before FROM that
 * the series must not show. The cohorts of a day are the twelve months before its month and its month, as the job writes them.
 */
async function seed(): Promise<void> {
  await client.db.execute(sql`DELETE FROM fpp.stat_daily`)
  await client.db.execute(sql`
    INSERT INTO fpp.stat_daily (day, metric, dimension, value)
    VALUES (${addDays(FROM, -3)}::date, 'estimators_new', '', 99)`)
  await client.db.execute(sql`
    INSERT INTO fpp.stat_daily (day, metric, dimension, value)
    SELECT d::date, m.metric, '',
      CASE m.metric
        WHEN 'rounds' THEN (d::date - ${FROM}::date) % 7 + 1
        WHEN 'votes' THEN 2 * ((d::date - ${FROM}::date) % 7 + 1)
        WHEN 'rooms_created' THEN (d::date - ${FROM}::date) % 4
        WHEN 'estimators_new' THEN 1
        WHEN 'estimators_returned' THEN (d::date - ${FROM}::date) % 3
        WHEN 'rooms_returned' THEN 2
        WHEN 'estimators_returning_30d' THEN 40
        WHEN 'rooms_returning_30d' THEN 30
        WHEN 'estimators_wtd' THEN extract(isodow FROM d)::int
        WHEN 'estimators_wtd_returning' THEN 100 + extract(isodow FROM d)::int
      END
    FROM generate_series(${FROM}::date, ${LAST}::date, interval '1 day') AS d,
         (VALUES ('rounds'), ('votes'), ('rooms_created'), ('estimators_new'), ('estimators_returned'),
                 ('rooms_returned'), ('estimators_returning_30d'), ('rooms_returning_30d'),
                 ('estimators_wtd'), ('estimators_wtd_returning')) AS m(metric)`)
  await client.db.execute(sql`
    INSERT INTO fpp.stat_daily (day, metric, dimension, value)
    SELECT d::date, 'cohort_active', to_char(c, 'YYYY-MM'), extract(day FROM d)::int
    FROM generate_series(${FROM}::date, ${LAST}::date, interval '1 day') AS d
    CROSS JOIN LATERAL generate_series(date_trunc('month', d) - interval '12 months',
                                       date_trunc('month', d), interval '1 month') AS c`)
}

test('the days run from the first rounds day to today, one array entry each, and the rows before are left out', async () => {
  await seed()
  const series = await client.run(readHistory({ today: LAST }))
  const index = Array.from({ length: DAYS }, (_, i) => i)
  expect(series.days.from).toBe(FROM)
  expect(series.days.rounds).toEqual(index.map((i) => (i % 7) + 1))
  expect(series.days.votes).toEqual(index.map((i) => 2 * ((i % 7) + 1)))
  expect(series.days.roomsCreated).toEqual(index.map((i) => i % 4))
  expect(series.days.estimatorsNew).toEqual(index.map(() => 1))
  expect(series.days.estimatorsReturned).toEqual(index.map((i) => i % 3))
  expect(series.days.roomsReturned).toEqual(index.map(() => 2))
  expect(series.days.estimatorsReturning30d).toEqual(index.map(() => 40))
  expect(series.days.roomsReturning30d).toEqual(index.map(() => 30))
})

test('weeks hold the latest day of each week, months the sum of new estimators and the cohorts of their window', async () => {
  await seed()
  const series = await client.run(readHistory({ today: LAST }))

  // 152 Mondays from FROM to the Monday of today; every full week ends on a Sunday (7), the current one on a Wednesday (3).
  expect(series.weeks.from).toBe(FROM)
  expect(series.weeks.estimatorsWtd).toHaveLength(152)
  expect(series.weeks.estimatorsWtd.slice(0, -1).every((value) => value === 7)).toBe(true)
  expect(series.weeks.estimatorsWtd.at(-1)).toBe(3)
  expect(series.weeks.estimatorsWtdReturning.slice(0, -1).every((value) => value === 107)).toBe(
    true,
  )
  expect(series.weeks.estimatorsWtdReturning.at(-1)).toBe(103)

  expect(series.months.from).toBe('2023-07')
  expect(series.months.size).toHaveLength(36)
  expect(series.months.size[0]).toBe(15)
  expect(series.months.size[7]).toBe(29)
  expect(series.months.size.at(-1)).toBe(10)
  expect(sum(series.months.size)).toBe(DAYS)

  const active = (cohort: string) =>
    series.months.cohorts.find((row) => row.cohort === cohort)?.active
  // A cohort is written in the twelve months after its own and in it: the latest day's count there, null outside.
  expect(series.months.cohorts[0]?.cohort).toBe('2022-07')
  expect(series.months.cohorts.at(-1)?.cohort).toBe('2026-06')
  expect(active('2022-07')?.slice(0, 3)).toEqual([31, null, null])
  expect(active('2023-07')?.slice(0, 14)).toEqual([
    31,
    31,
    30,
    31,
    30,
    31,
    31,
    29,
    31,
    30,
    31,
    30,
    31,
    null,
  ])
  expect(active('2026-06')?.[23]).toBeNull()
  expect(active('2026-06')?.at(-1)).toBe(10)
})

test('before the first rolled day every series is empty', async () => {
  await client.db.execute(sql`DELETE FROM fpp.stat_daily`)
  const series = await client.run(readHistory({ today: LAST }))
  expect(series.days.from).toBe(LAST)
  expect(series.days.rounds).toEqual([])
  expect(series.weeks).toEqual({
    from: '2026-06-08',
    estimatorsWtd: [],
    estimatorsWtdReturning: [],
  })
  expect(series.months).toEqual({ from: '2026-06', size: [], cohorts: [] })
})

test('just after midnight on a Tuesday the series end on Monday, and Tuesday is in neither span of last7', async () => {
  await seed()
  // The job's last tick was on Monday: Tuesday has no row yet.
  await client.db.execute(sql`DELETE FROM fpp.stat_daily WHERE day > '2026-06-08'::date`)
  const stats = postgresStats({
    run: client.run,
    now: () => new Date('2026-06-09T00:01:00Z'),
    tablesOpen: () => 0,
    failed: (error) => {
      throw error
    },
  })

  const history = await stats.history()
  const figures = await stats.read()
  if (!history.ok || !figures.ok) throw new Error('unavailable')

  const { days, weeks } = history.body
  const length = DAYS - 2
  expect(addDays(days.from, days.rounds.length - 1)).toBe('2026-06-08')
  for (const series of Object.values(days).filter((value) => Array.isArray(value)))
    expect(series).toHaveLength(length)
  expect(days.estimatorsReturning30d.at(-1)).toBe(40)
  expect(addDays(weeks.from, 7 * (weeks.estimatorsWtd.length - 1))).toBe('2026-06-08')

  const { current, previous, change } = figures.body.last7
  expect([current.from, current.to]).toEqual(['2026-06-02', '2026-06-08'])
  expect([previous.from, previous.to]).toEqual(['2026-05-26', '2026-06-01'])
  // One new estimator a day.
  expect([current.estimatorsNew, previous.estimatorsNew, change.estimatorsNew]).toEqual([7, 7, 0])
})
