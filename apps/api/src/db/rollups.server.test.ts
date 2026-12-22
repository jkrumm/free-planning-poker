import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { sql } from 'drizzle-orm'
import { Effect } from 'effect'
import { ATTR, EVENT } from '@fpp/telemetry/names'
import { createApp } from '../http/app.ts'
import {
  HEALTHY,
  NO_BROWSER_LOGS,
  NO_MESSAGES,
  NO_ROOMS,
  IGNORE_FAILURES,
} from '../../test/support.ts'
import { connect, startDb, type DbClient, type TestDb } from '../../test/db.ts'
import { postgresStats } from '../app/stats.ts'
import { rollupTick } from '../jobs/rollup.ts'
import { computeDay, readStats, recordOpenTables, rollupDay } from './rollups.ts'
import { rowsOf } from './sql.ts'
import { createRoom } from './rooms.ts'
import { insertRound } from './rounds.ts'
import { METRIC } from '../core/stat-metrics.ts'
import { upsertDailyStat, upsertTopics } from '../../test/db/fixtures.ts'
import { addDays } from '../core/stat-calendar.ts'
import { EXPECTED, FIXTURE_DAYS, seedFixture, type DayFigures } from '../../test/stat-fixture.ts'
import {
  RETENTION_DAYS,
  RETENTION_EXPECTED,
  RETENTION_RETURNED_TOTALS,
  seedRetention,
  type RetentionFigures,
} from '../../test/retention-fixture.ts'

let client: TestDb
const clients: DbClient[] = []

const at = (iso: string) => () => new Date(iso)

beforeAll(async () => {
  client = await startDb({ max: 4 })
  await seedFixture(client)
}, 60_000)

afterAll(async () => {
  await Promise.all(clients.map((one) => one.close()))
  await client?.stop()
})

type StatRow = { day: string; metric: string; dimension: string; value: number }

const RETENTION_SCALARS = [
  METRIC.estimatorsReturned,
  METRIC.roomsReturned,
  METRIC.estimatorsReturning30d,
  METRIC.roomsReturning30d,
  METRIC.estimatorsWtd,
  METRIC.estimatorsWtdReturning,
]
const RETENTION_METRICS = new Set<string>([...RETENTION_SCALARS, METRIC.cohortActive])

const statRows = async (where = sql`true`): Promise<StatRow[]> =>
  rowsOf<{ day: string; metric: string; dimension: string; value: number }>(
    await client.db.execute(sql`
      SELECT day::text AS day, metric, dimension, value FROM fpp.stat_daily WHERE ${where}
      ORDER BY day, metric, dimension`),
  )

/** What a day's rows say, in the shape of the hand-counted fixture. */
function figuresOf(rows: readonly StatRow[], day: string): DayFigures {
  const of = (metric: string) =>
    rows.find((row) => row.day === day && row.metric === metric && row.dimension === '')?.value ??
    -1
  const dims = (metric: string) =>
    Object.fromEntries(
      rows
        .filter((row) => row.day === day && row.metric === metric)
        .map((row) => [row.dimension, row.value]),
    )
  return {
    rounds: of(METRIC.rounds),
    votes: of(METRIC.votes),
    consensus: of(METRIC.roundsConsensus),
    created: of(METRIC.roomsCreated),
    active: of(METRIC.roomsActive),
    estimators: of(METRIC.estimators),
    estimatorsNew: of(METRIC.estimatorsNew),
    voters: dims(METRIC.roundsByVoters),
    spread: dims(METRIC.roundsBySpread),
    hours: dims(METRIC.roundsByHour),
    cards: dims(METRIC.cardVotes),
  }
}

describe('the daily rollup', () => {
  test('rolls ten seeded days into exactly the hand-counted rows, and a second run changes nothing', async () => {
    for (const day of FIXTURE_DAYS) expect(await client.run(rollupDay({ day }))).toBe(true)
    const first = await statRows()
    for (const day of FIXTURE_DAYS) expect(figuresOf(first, day)).toEqual(EXPECTED[day]!)

    for (const day of FIXTURE_DAYS) expect(await client.run(rollupDay({ day }))).toBe(true)
    expect(await statRows()).toEqual(first)
    // Nine scalars a day, the sparse hours and the cards (the retention metrics have their own fixture below).
    const sparse = Object.values(EXPECTED).reduce(
      (n, d) =>
        n +
        [d.hours, d.cards, d.voters, d.spread].reduce((m, rows) => m + Object.keys(rows).length, 0),
      0,
    )
    expect(first.filter((row) => !RETENTION_METRICS.has(row.metric))).toHaveLength(
      FIXTURE_DAYS.length * 9 + sparse,
    )
    // A day always has the six retention scalars, a zero included.
    for (const day of FIXTURE_DAYS)
      for (const metric of RETENTION_SCALARS)
        expect(first.some((row) => row.day === day && row.metric === metric)).toBe(true)
  })

  test('a day is the UTC day: a round at exactly midnight belongs to the day it opens', async () => {
    const rows = await client.run(computeDay('2026-06-04'))
    expect(rows.find((row) => row.metric === METRIC.rounds)?.value).toBe(1)
    expect(
      await client
        .run(computeDay('2026-06-03'))
        .then((r) => r.find((x) => x.metric === METRIC.rounds)?.value),
    ).toBe(2)
  })

  test("replacing a day leaves the importer's rows and drops a dimension that is gone", async () => {
    await client.run(
      upsertDailyStat({
        day: '2026-06-01',
        metric: METRIC.pageViews,
        dimension: '/',
        value: 7,
      }),
    )
    await client.run(
      upsertDailyStat({
        day: '2026-06-01',
        metric: METRIC.cardVotes,
        dimension: 'fibonacci/99',
        value: 1,
      }),
    )
    await client.run(rollupDay({ day: '2026-06-01' }))
    const rows = await statRows(sql`day = '2026-06-01'`)
    expect(rows.find((row) => row.metric === METRIC.pageViews)?.value).toBe(7)
    expect(rows.some((row) => row.dimension === 'fibonacci/99')).toBe(false)
    expect(figuresOf(rows, '2026-06-01')).toEqual(EXPECTED['2026-06-01']!)
    await client.db.execute(sql`DELETE FROM fpp.stat_daily WHERE metric = ${METRIC.pageViews}`)
  })
})

describe('the open tables', () => {
  test("a day keeps its highest sample, the rollup leaves it, and the answer lists the last 30 days' peaks", async () => {
    const sample = (day: string, open: number) => client.run(recordOpenTables({ day, open }))
    await sample('2026-05-11', 9)
    await sample('2026-05-12', 2)
    await sample('2026-06-09', 3)
    await sample('2026-06-09', 7)
    await sample('2026-06-09', 5)
    await sample('2026-06-10', 0)
    await client.run(rollupDay({ day: '2026-06-09' }))

    const stats = await client.run(readStats({ today: '2026-06-10' }))
    expect(stats.tablesOpenByDay).toEqual([
      { day: '2026-05-12', peak: 2 },
      { day: '2026-06-09', peak: 7 },
      { day: '2026-06-10', peak: 0 },
    ])
    await client.db.execute(sql`DELETE FROM fpp.stat_daily WHERE metric = ${METRIC.tablesOpenPeak}`)
  })
})

describe('the tick', () => {
  test('fills the days it missed, then rolls today, and yesterday once more after midnight', async () => {
    await client.db.execute(sql`DELETE FROM fpp.stat_daily`)
    const tick = (iso: string) => client.run(rollupTick({ now: at(iso), record: () => {} }))

    expect(await tick('2026-06-10T12:00:00Z')).toEqual({
      days: [...FIXTURE_DAYS],
      contended: false,
    })
    expect(await tick('2026-06-10T13:00:00Z')).toEqual({ days: ['2026-06-10'], contended: false })
    expect(await tick('2026-06-11T00:30:00Z')).toEqual({
      days: ['2026-06-10', '2026-06-11'],
      contended: false,
    })
    expect(await tick('2026-06-11T01:30:00Z')).toEqual({ days: ['2026-06-11'], contended: false })
    // The process was down for two days.
    expect(await tick('2026-06-13T09:00:00Z')).toEqual({
      days: ['2026-06-11', '2026-06-12', '2026-06-13'],
      contended: false,
    })
    const rows = await statRows()
    for (const day of FIXTURE_DAYS) expect(figuresOf(rows, day)).toEqual(EXPECTED[day]!)
  })

  test('two runners on one database: while one rolls a day the other does nothing', async () => {
    const other = connect(client.url, { max: 3 })
    clients.push(other)
    const now = at('2026-06-13T10:00:00Z')

    let entered!: () => void
    const inside = new Promise<void>((resolve) => (entered = resolve))
    let release!: () => void
    const gate = new Promise<void>((resolve) => (release = resolve))
    let ranByA = 0
    let ranByB = 0

    const first = client.run(
      rollupTick({
        now,
        record: () => {},
        compute: (day) =>
          Effect.flatMap(
            Effect.promise(async () => {
              ranByA += 1
              entered()
              await gate
            }),
            () => computeDay(day),
          ),
      }),
    )
    await inside
    const second = await other.run(
      rollupTick({
        now,
        record: () => {},
        compute: (day) =>
          Effect.suspend(() => {
            ranByB += 1
            return computeDay(day)
          }),
      }),
    )
    expect(second).toEqual({ days: [], contended: true })
    expect(ranByB).toBe(0)
    release()
    expect(await first).toEqual({ days: ['2026-06-13'], contended: false })
    expect(ranByA).toBe(1)

    // The lock is released with the transaction: the other runner works at its next tick.
    expect(await other.run(rollupTick({ now, record: () => {} }))).toEqual({
      days: ['2026-06-13'],
      contended: false,
    })
  })
})

describe('the public figures', () => {
  test('totals, weeks, cards, heatmap and week over week from the rolled days', async () => {
    for (const day of FIXTURE_DAYS) await client.run(rollupDay({ day }))
    const stats = await client.run(readStats({ today: '2026-06-10' }))
    // Of the ten rounds, one had a single voter and one a custom deck: 3 of the other 8 agreed.
    expect(stats.totals).toEqual({
      rounds: 10,
      votes: 23,
      roomsCreated: 3,
      consensusRounds: 3,
      estimates: 23,
    })
    expect(stats.consensusRate).toBe(3 / 8)
    expect(stats.agreement).toEqual({
      byVoters: [
        { voters: '2', rounds: 4, agreed: 2 },
        { voters: '3-4', rounds: 4, agreed: 1 },
        { voters: '5-6', rounds: 0, agreed: 0 },
        { voters: '7-9', rounds: 0, agreed: 0 },
        { voters: '10+', rounds: 0, agreed: 0 },
      ],
      bySpread: [
        { apart: '0', rounds: 4 },
        { apart: '1', rounds: 3 },
        { apart: '2', rounds: 1 },
        { apart: 'more', rounds: 0 },
      ],
    })
    expect(stats.weeks).toHaveLength(52)
    expect(stats.weeks.at(-1)).toEqual({ week: '2026-06-08', rounds: 3, consensus: 1 })
    expect(stats.weeks.at(-2)).toEqual({ week: '2026-06-01', rounds: 7, consensus: 2 })
    expect(stats.heatmap).toHaveLength(168)
    // 2026-06-01 is a Monday: 09:00 holds two rounds; Saturday 12:00 one; Monday 08:00 (the 8th and the 10th, a Wednesday).
    const cell = (weekday: number, hour: number) =>
      stats.heatmap.find((c) => c.weekday === weekday && c.hour === hour)?.rounds
    expect(cell(1, 9)).toBe(2)
    expect(cell(6, 12)).toBe(1)
    expect(cell(1, 8)).toBe(2)
    expect(cell(3, 8)).toBe(1)
    expect(cell(3, 0)).toBe(1)
    expect(cell(3, 23)).toBe(1)
    expect(stats.cards.filter((c) => c.deck === 'fibonacci').slice(0, 2)).toEqual([
      { deck: 'fibonacci', label: '5', votes: 9 },
      { deck: 'fibonacci', label: '8', votes: 3 },
    ])
    expect(stats.cards.some((c) => c.deck === 'custom')).toBe(false)
    // Wednesday the 10th: Monday to Wednesday of both weeks.
    expect(stats.weekOverWeek.workingDays).toBe(3)
    expect(stats.weekOverWeek.current).toEqual({
      from: '2026-06-08',
      to: '2026-06-10',
      rounds: 3,
      votes: 5,
      roomsCreated: 0,
      estimatorsNew: 1,
    })
    expect(stats.weekOverWeek.previous).toEqual({
      from: '2026-06-01',
      to: '2026-06-03',
      rounds: 5,
      votes: 14,
      roomsCreated: 3,
      estimatorsNew: 3,
    })
    expect(stats.weekOverWeek.change).toEqual({
      rounds: -0.4,
      votes: (5 - 14) / 14,
      roomsCreated: -1,
      estimatorsNew: (1 - 3) / 3,
    })
  })

  test("totals.users is v1's count and the new devices of the days after v1's last imported day", async () => {
    const users = async () => (await client.run(readStats({ today: '2026-06-10' }))).totals.users
    // No import: there is no v1 count, so there is no figure.
    expect(await users()).toBeUndefined()

    const newDevices = async (from: string) =>
      (await statRows(sql`metric = ${METRIC.estimatorsNew} AND day > ${from}::date`)).reduce(
        (sum, row) => sum + row.value,
        0,
      )
    // The fixture's days are rolled: some have new devices up to 2026-06-03 and some after it.
    const after = await newDevices('2026-06-03')
    expect(after).toBeGreaterThan(0)
    expect(await newDevices('1970-01-01')).toBeGreaterThan(after)

    await client.run(upsertDailyStat({ day: '2026-06-03', metric: METRIC.v1Users, value: 20_000 }))
    expect(await users()).toBe(20_000 + after)

    // A later import counts again: the latest day's count stands, and only the days after it are added.
    await client.run(upsertDailyStat({ day: '2026-06-09', metric: METRIC.v1Users, value: 20_100 }))
    expect(await users()).toBe(20_100 + (await newDevices('2026-06-09')))

    await client.db.execute(sql`DELETE FROM fpp.stat_daily WHERE metric = ${METRIC.v1Users}`)
  })

  test('week over week is null where the previous span has nothing', async () => {
    const stats = await client.run(readStats({ today: '2026-06-02' }))
    expect(stats.weekOverWeek.previous.rounds).toBe(0)
    expect(stats.weekOverWeek.change.rounds).toBeNull()
  })

  test('answers over a year of rollups, and the time it takes is printed', async () => {
    const year = connect(client.url, { max: 2 })
    clients.push(year)
    await year.db.execute(sql`DELETE FROM fpp.stat_daily`)
    const last = '2026-06-10'
    const decks = ['fibonacci', 'modified-fibonacci', 't-shirt', 'powers-of-two']
    await year.db.execute(sql`
      INSERT INTO fpp.stat_daily (day, metric, dimension, value)
      SELECT d::date, m.metric, '', (extract(doy FROM d)::int % 50 + 1)
      FROM generate_series(${last}::date - 364, ${last}::date, interval '1 day') AS d,
           (VALUES ('rounds'), ('votes'), ('rounds_consensus'), ('rooms_created'), ('rooms_active'),
                   ('estimators'), ('estimators_new')) AS m(metric)`)
    await year.db.execute(sql`
      INSERT INTO fpp.stat_daily (day, metric, dimension, value)
      SELECT d::date, 'rounds_by_hour', lpad(h::text, 2, '0'), (h + 1)
      FROM generate_series(${last}::date - 364, ${last}::date, interval '1 day') AS d, generate_series(0, 23) AS h`)
    for (const deck of decks)
      await year.db.execute(sql`
        INSERT INTO fpp.stat_daily (day, metric, dimension, value)
        SELECT d::date, 'card_votes', ${deck} || '/' || c, (length(c) + 1)
        FROM generate_series(${last}::date - 364, ${last}::date, interval '1 day') AS d,
             unnest(ARRAY['1','2','3','5','8','13','21','34','55','89','?','coffee']) AS c`)
    const [{ n }] = rowsOf<{ n: string }>(
      await year.db.execute(sql`SELECT count(*) AS n FROM fpp.stat_daily`),
    ) as [{ n: string }]

    const stats = postgresStats({
      run: year.run,
      now: () => new Date(`${last}T12:00:00Z`),
      tablesOpen: () => 0,
      failed: (error) => {
        throw error
      },
    })
    const app = createApp({
      build: { version: 'test', commit: 'test' },
      rooms: NO_ROOMS,
      messages: NO_MESSAGES,
      origins: new Set(),
      client: () => 'test',
      stats,
      browserLogs: NO_BROWSER_LOGS,
      health: HEALTHY,
      failed: IGNORE_FAILURES,
    })
    const get = () => app.handle(new Request('http://localhost/api/stats'))
    const started = performance.now()
    const cold = await get()
    const coldMs = performance.now() - started
    const warmStarted = performance.now()
    const warm = await get()
    const warmMs = performance.now() - warmStarted
    // oxlint-disable-next-line no-console -- the measurement a reader of the run looks for, printed on purpose
    console.log(
      `stats over ${n} rollup rows (365 days): cold ${coldMs.toFixed(1)} ms, cached ${warmMs.toFixed(2)} ms`,
    )
    expect(cold.status).toBe(200)
    expect(((await cold.json()) as { weeks: unknown[] }).weeks).toHaveLength(52)
    expect(warm.status).toBe(200)
    expect(addDays(last, 0)).toBe(last)
    // A generous bound: the figure is in the pull request, this only catches a query that scans the world.
    expect(coldMs).toBeLessThan(2000)
  })
})

describe('the retention metrics', () => {
  let retention: TestDb
  let deleted = 0

  beforeAll(async () => {
    retention = await startDb({ max: 4 })
    ;({ deleted } = await seedRetention(retention))
  }, 60_000)

  afterAll(async () => {
    await retention?.stop()
  })

  const rows = async (): Promise<StatRow[]> =>
    rowsOf<StatRow>(
      await retention.db.execute(sql`
        SELECT day::text AS day, metric, dimension, value FROM fpp.stat_daily
        ORDER BY day, metric, dimension`),
    )

  /** What a day's rows say about retention, in the shape of the hand-counted fixture. */
  function retentionOf(all: readonly StatRow[], day: string): RetentionFigures {
    const of = (metric: string) =>
      all.find((row) => row.day === day && row.metric === metric && row.dimension === '')?.value ??
      -1
    return {
      returned: of(METRIC.estimatorsReturned),
      roomsReturned: of(METRIC.roomsReturned),
      returning30d: of(METRIC.estimatorsReturning30d),
      roomsReturning30d: of(METRIC.roomsReturning30d),
      wtd: of(METRIC.estimatorsWtd),
      wtdReturning: of(METRIC.estimatorsWtdReturning),
      cohorts: Object.fromEntries(
        all
          .filter((row) => row.day === day && row.metric === METRIC.cohortActive)
          .map((row) => [row.dimension, row.value]),
      ),
    }
  }

  test('rolls seventy days into the hand-counted returning figures, and a second run changes nothing', async () => {
    // The device last seen 14 months ago was deleted by the 13-month job before the first roll.
    expect(deleted).toBe(1)
    for (const day of RETENTION_DAYS) expect(await retention.run(rollupDay({ day }))).toBe(true)
    const first = await rows()
    for (const [day, figures] of Object.entries(RETENTION_EXPECTED))
      expect([day, retentionOf(first, day)]).toEqual([day, figures])

    const total = (metric: string) =>
      first.filter((row) => row.metric === metric).reduce((n, row) => n + row.value, 0)
    expect(total(METRIC.estimatorsReturned)).toBe(RETENTION_RETURNED_TOTALS.estimators)
    expect(total(METRIC.roomsReturned)).toBe(RETENTION_RETURNED_TOTALS.rooms)
    // A day with no device this month has no cohort row at all.
    expect(
      first.some((row) => row.day === '2026-04-01' && row.metric === METRIC.cohortActive),
    ).toBe(false)

    // A day rolled twice: the same rows, not one more.
    for (const day of ['2026-04-07', '2026-06-03', '2026-06-05'])
      expect(await retention.run(rollupDay({ day }))).toBe(true)
    expect(await rows()).toEqual(first)
  })

  test('a device absent for 14 months is new on its return and returns again on its next day', async () => {
    const all = await rows()
    const of = (day: string, metric: string) =>
      all.find((row) => row.day === day && row.metric === metric && row.dimension === '')?.value
    // 2026-04-20: d and h are both new.
    expect(of('2026-04-20', METRIC.estimatorsNew)).toBe(2)
    expect(of('2026-04-20', METRIC.estimatorsReturned)).toBe(0)
    // 2026-05-02: h is seen again, and it is its second day.
    expect(of('2026-05-02', METRIC.estimatorsNew)).toBe(0)
    expect(of('2026-05-02', METRIC.estimatorsReturned)).toBe(1)
  })
})

describe('the day that closed', () => {
  /** Rolls a tick the morning after each day, over a table holding exactly `days`, and returns the events. */
  const closing = async (days: Record<string, { estimators: number; rounds: number }>) => {
    await client.db.execute(sql`DELETE FROM fpp.stat_daily`)
    // One row to start from; every tick then rolls the days up to its own through `compute`.
    const [first = ''] = Object.keys(days)
    await client.run(upsertDailyStat({ day: first, metric: METRIC.rounds, value: 0 }))
    const events: string[] = []
    for (const day of Object.keys(days)) {
      await client.run(
        rollupTick({
          now: at(`${addDays(day, 1)}T00:30:00Z`),
          // The given counts stand for the day's rounds.
          compute: (of) =>
            Effect.succeed(
              [METRIC.estimators, METRIC.rounds].map((metric) => ({
                metric,
                dimension: '',
                value: days[of]?.[metric as 'estimators' | 'rounds'] ?? 0,
              })),
            ),
          record: (name) => events.push(`${day} ${name}`),
        }),
      )
    }
    return events
  }
  const NORMAL = { estimators: 19, rounds: 21 }
  const FEW_PEOPLE = { estimators: 18, rounds: 21 }
  const FEW_ROUNDS = { estimators: 19, rounds: 20 }
  const lows = (events: string[]) => events.filter((event) => event.endsWith(EVENT.DAY_LOW))

  test('each day closes once with its counts, and a second tick says nothing', async () => {
    await client.db.execute(sql`DELETE FROM fpp.stat_daily`)
    const events: unknown[] = []
    const tick = (iso: string) =>
      client.run(rollupTick({ now: at(iso), record: (name, attrs) => events.push([name, attrs]) }))
    await tick('2026-06-02T00:30:00Z')
    await tick('2026-06-02T01:30:00Z')
    expect(events).toEqual([
      [
        EVENT.DAY_CLOSED,
        {
          [ATTR.DAY_ROOMS]: expect.any(Number),
          [ATTR.DAY_ROUNDS]: EXPECTED['2026-06-01']!.rounds,
          [ATTR.DAY_ESTIMATORS]: EXPECTED['2026-06-01']!.estimators,
        },
      ],
    ])
  })

  test('one low working day says nothing, the second in a row is low', async () => {
    // Monday to Wednesday.
    const one = await closing({
      '2026-06-01': NORMAL,
      '2026-06-02': FEW_PEOPLE,
      '2026-06-03': NORMAL,
    })
    expect(one).toHaveLength(3)
    expect(lows(one)).toEqual([])
    const two = await closing({ '2026-06-01': FEW_PEOPLE, '2026-06-02': FEW_ROUNDS })
    expect(lows(two)).toEqual([`2026-06-02 ${EVENT.DAY_LOW}`])
  })

  test('a weekend says nothing, and Monday counts on from Friday', async () => {
    const none = { estimators: 0, rounds: 0 }
    const events = await closing({
      '2026-06-05': FEW_PEOPLE,
      '2026-06-06': none,
      '2026-06-07': none,
      '2026-06-08': FEW_PEOPLE,
    })
    expect(lows(events)).toEqual([`2026-06-08 ${EVENT.DAY_LOW}`])
  })

  test('the days from 24 December to 3 January are left out', async () => {
    const events = await closing({
      '2026-12-23': FEW_PEOPLE,
      '2026-12-24': FEW_PEOPLE,
      '2027-01-01': FEW_PEOPLE,
      '2027-01-04': FEW_PEOPLE,
    })
    expect(lows(events)).toEqual([`2027-01-04 ${EVENT.DAY_LOW}`])
  })
})

const BACKFILL = new URL(
  '../../drizzle/20261222131311_spectator_seats_backfill/migration.sql',
  import.meta.url,
)

/** One revealed round of a room of its own. */
async function seedRound(
  client: TestDb,
  round: { at: string; voters: number; spectators: number },
) {
  const revealedAt = new Date(round.at)
  const roomId = await client.run(createRoom({ createdAt: revealedAt }))
  const [topic] = await client.run(
    upsertTopics({ roomId, topics: [{ id: Bun.randomUUIDv7(), position: 1, title: 'x' }] }),
  )
  const votes = Array.from({ length: round.voters }, (_, seat) => ({ seat, label: '5', value: 5 }))
  await client.run(
    insertRound({
      round: {
        id: Bun.randomUUIDv7(),
        roomId,
        topicId: topic!.id,
        no: 1,
        attempt: 1,
        deck: { id: 'fibonacci' },
        startedAt: revealedAt,
        revealedAt,
        players: round.voters,
        spectators: round.spectators,
        distribution: [{ label: '5', value: 5, count: round.voters }],
        consensus: true,
        autoReveal: false,
      },
      votes,
    }),
  )
}

describe('everybody at the table', () => {
  let table: TestDb

  beforeAll(async () => {
    table = await startDb({ max: 4 })
  }, 60_000)

  afterAll(async () => {
    await table?.stop()
  })

  test('a round with four votes and two spectators adds six to estimates and four to votes', async () => {
    const day = '2026-07-01'
    await seedRound(table, { at: `${day}T10:00:00Z`, voters: 4, spectators: 2 })
    expect(await table.run(rollupDay({ day }))).toBe(true)
    const { totals } = await table.run(readStats({ today: day }))
    expect([totals.estimates, totals.votes]).toEqual([6, 4])
  })

  test('the migration counts the spectators of the days rolled before the metric existed', async () => {
    await table.db.execute(sql`DELETE FROM fpp.stat_daily WHERE metric = 'spectator_seats'`)
    const backfill = sql.raw(await Bun.file(BACKFILL).text())
    await table.db.execute(backfill)
    await table.db.execute(backfill)
    const { totals } = await table.run(readStats({ today: '2026-07-01' }))
    expect(totals.estimates).toBe(6)
  })
})
