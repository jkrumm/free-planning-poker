/**
 * The one-time import of v1 on a private Postgres, from a dump a real `mariadb-dump` 11.4 wrote
 * (`v1-fixture.seed.sql` holds its rows and how it was made). The tests run in order on one database: the dry run, two
 * applies, what the rows hold, then the API on the imported data.
 */
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { sql } from 'drizzle-orm'
import { freePort, startTestDatabase, type TestDatabase, until } from 'basalt-server/test'
import type { DbClient } from '../db.ts'
import { NUMBER_HOLD, V1_NAME_HOLD } from '../../src/core/holds.ts'
import { computeDay } from '../../src/db/rollups.ts'
import { METRIC } from '../../src/core/stat-metrics.ts'
import { at, interval } from '../../src/db/sql.ts'
import type { StatsBody } from '../../src/http/stats.ts'
import {
  formatReport,
  ImportRefused,
  type ImportOptions,
  type ImportReport,
  ReplaceRefused,
  runImport,
} from '../../src/jobs/import-v1/command.ts'
import { TARGET_TABLES } from '../../src/jobs/import-v1/target.ts'
import { createRoom, prepare, query, startApi } from '../api.ts'
import { hello, TestClient } from '../contract/client.ts'
import { ENV } from '../support.ts'

const DUMP = new URL('./v1-fixture.sql', import.meta.url).pathname
/** The fixture's present: its last page view is this morning, its last vote yesterday. */
const NOW = new Date('2026-11-20T12:00:00Z')
/** The metrics of the retention counts (apps/api/src/core/import-v1/retention.ts), checked in their own test. */
const RETENTION = [
  METRIC.estimatorsReturned,
  METRIC.roomsReturned,
  METRIC.estimatorsReturning30d,
  METRIC.roomsReturning30d,
  METRIC.estimatorsWtd,
  METRIC.estimatorsWtdReturning,
  METRIC.cohortActive,
]
const USERS = [
  'v1userAAAAAAAAAAAAAA1',
  'v1userAAAAAAAAAAAAAA2',
  'v1userAAAAAAAAAAAAAA3',
  'v1userAAAAAAAAAAAAAA4',
]

let cluster: TestDatabase
let db: DbClient
let options: ImportOptions

beforeAll(async () => {
  cluster = await startTestDatabase()
  db = await prepare(cluster.url)
  options = {
    dump: Bun.file(DUMP),
    databaseUrl: cluster.url,
    visitorKey: ENV.VISITOR_KEY,
    apply: false,
    allowOtherOrigins: false,
    replace: false,
    beta: false,
    now: NOW,
  }
}, 60_000)

afterAll(async () => {
  await db?.close()
  await cluster?.stop()
})

const one = async <Row>(statement: ReturnType<typeof sql>) => (await query<Row>(db, statement))[0]

/** Each table's row count and a checksum of every row it holds. */
async function tables() {
  const out: Record<string, { rows: number; sum: string }> = {}
  for (const table of TARGET_TABLES) {
    const row = await one<{ n: string; sum: string }>(sql`
      SELECT count(*) AS n, md5(coalesce(string_agg(t::text, ',' ORDER BY t::text), '')) AS sum
      FROM ${sql.raw(`fpp.${table}`)} t`)
    out[table] = { rows: Number(row?.n), sum: String(row?.sum) }
  }
  return out
}

const skipOf = (report: ImportReport, id: number, part: string) =>
  report.skips.find((skip) => skip.table === 'fpp_rooms' && skip.id === id && skip.part === part)

describe('the import', () => {
  let dry: ImportReport

  test('the dry run prints counts per source and target table and every skip with its reason, and writes nothing', async () => {
    dry = await runImport(options)
    const printed = formatReport(dry)
    expect(printed).toContain('dry run')
    expect(printed).toMatch(/fpp_rooms\s+13/)
    expect(printed).toMatch(/fpp_votes\s+12/)
    expect(printed).toMatch(/fpp_estimations\s+25/)
    expect(printed).toMatch(/room\s+13\s+0\s+0\s+0/)
    expect(printed).toMatch(/round\s+6\s+0\s+0\s+0/)
    expect(printed).toMatch(/v1 addresses without a v9 room: \d+/)
    for (const skip of dry.skips)
      expect(printed).toContain(`${skip.table} ${skip.id} ${skip.part}: ${skip.reason}`)
    expect(dry.source).toEqual({
      fpp_rooms: 13,
      fpp_users: 4,
      fpp_votes: 12,
      fpp_estimations: 25,
      fpp_page_views: 5,
      fpp_events: 4,
    })
    expect(dry.estimationsNotVotes).toBe(4)
    // The 34 is no card of v1's deck.
    expect(dry.votesOffDeck).toBe(1)
    expect(dry.target.visitor_day.planned).toBe(5)
    // Thirteen numbers (one of two digits), two names of digits only; five names: team-alpha, my-team, muller, o-neil-x, rockets.
    expect(dry.target.room_slug.planned).toBe(13 + 2 + 5)
    expect(Object.values(await tables()).every((table) => table.rows === 0)).toBe(true)
  })

  test('apply writes what the dry run planned; a second apply leaves every count and checksum unchanged', async () => {
    const first = await runImport({ ...options, apply: true })
    for (const table of TARGET_TABLES) {
      expect(first.target[table].written).toBe(dry.target[table].planned)
      expect(first.target[table].after).toBe(dry.target[table].planned)
    }
    const once = await tables()
    const second = await runImport({ ...options, apply: true })
    expect(TARGET_TABLES.map((table) => second.target[table].written)).toEqual(
      TARGET_TABLES.map(() => 0),
    )
    expect(await tables()).toEqual(once)
    expect(second.skips).toEqual(first.skips)
  })

  test("v1's users are one stored number, the dump's fpp_users rows, on v1's last imported day", async () => {
    const rows = await query(
      db,
      sql`SELECT day::text AS day, dimension, value FROM fpp.stat_daily WHERE metric = ${METRIC.v1Users}`,
    )
    expect(rows).toEqual([{ day: '2026-11-20', dimension: '', value: USERS.length }])
  })

  test('a room with a name gets two addresses, released at its last use plus each hold; a name the rule refuses is a skip with its reason', async () => {
    const lastUsed = new Date('2026-11-01T08:00:00Z')
    const addresses = await query<{
      slug: string
      kind: string
      is_primary: boolean
      on_time: boolean
    }>(
      db,
      sql`SELECT slug, kind, is_primary,
                 release_at = CASE kind WHEN 'number' THEN ${at(lastUsed)} + ${interval(NUMBER_HOLD)}
                                        ELSE ${at(NOW)} + ${interval(V1_NAME_HOLD)} END AS on_time
          FROM fpp.room_slug WHERE room_id = 2 ORDER BY kind`,
    )
    expect(addresses).toEqual([
      { slug: 'team-alpha', kind: 'name', is_primary: true, on_time: true },
      { slug: '234567', kind: 'number', is_primary: false, on_time: true },
    ])
    expect(await one(sql`SELECT name, origin FROM fpp.room WHERE id = 2`)).toEqual({
      name: 'team-alpha',
      origin: 'v1',
    })

    const primary = async (id: number) =>
      (
        await one<{ slug: string }>(
          sql`SELECT slug FROM fpp.room_slug WHERE room_id = ${id} AND is_primary`,
        )
      )?.slug
    expect(await primary(1)).toBe('123456')
    expect(await primary(3)).toBe('my-team')
    expect(await primary(6)).toBe('muller')
    expect(await primary(11)).toBe('o-neil-x')
    expect(await primary(12)).toBe('rockets')
    expect(await primary(4)).toBe('456789')
    expect(await primary(5)).toBe('42')

    expect(skipOf(dry, 4, 'name')?.reason).toContain('no v9 name remains')
    expect(skipOf(dry, 9, 'name')?.reason).toContain('no v9 name remains')
    expect(await primary(13)).toBe('334455')
    // A name of six digits stays an address of its room, as a number beside the room's own.
    expect(
      await query(
        db,
        sql`SELECT slug, kind, is_primary FROM fpp.room_slug WHERE room_id = 8 ORDER BY slug`,
      ),
    ).toEqual([
      { slug: '789012', kind: 'number', is_primary: true },
      { slug: '999999', kind: 'number', is_primary: false },
    ])
    expect(skipOf(dry, 8, 'name')).toBeUndefined()
    expect(skipOf(dry, 5, 'number')).toBeUndefined()
    expect(skipOf(dry, 7, 'name')?.reason).toContain('room 3')
    expect(skipOf(dry, 10, 'name')?.reason).toContain('room 2')
    expect(dry.skips.filter((skip) => skip.table === 'fpp_rooms' && skip.part === 'room')).toEqual(
      [],
    )
    // No skip carries a room's name.
    expect(JSON.stringify(dry.skips)).not.toMatch(/my team|my_team|müller|team alpha|!!!/)
  })

  test("each votes row is one untitled topic and one round with v1's summary, a room's rounds numbered by time", async () => {
    const rounds = await query<Record<string, unknown>>(
      db,
      sql`SELECT r.room_id::int AS room, r.no, r.attempt, r.players, r.spectators, r.consensus, r.auto_reveal,
                 extract(epoch FROM r.revealed_at - r.started_at)::int AS seconds,
                 jsonb_typeof(r.deck) AS deck, r.deck->>'id' AS deck_id, r.distribution::text AS distribution,
                 r.summary::text AS summary, t.title, t.state, t.position
          FROM fpp.round r JOIN fpp.topic t ON t.id = r.topic_id ORDER BY r.revealed_at`,
    )
    expect(rounds).toHaveLength(6)
    expect(rounds[1]).toEqual({
      room: 1,
      no: 2,
      attempt: 1,
      players: 3,
      spectators: 1,
      consensus: false,
      auto_reveal: true,
      seconds: 125,
      deck: 'object',
      deck_id: 'fibonacci',
      distribution: '[]',
      summary: '{"count": 3, "lowest": 2, "average": 4.33, "highest": 8}',
      title: '',
      state: 'done',
      position: 2,
    })
    expect(rounds[3]).toMatchObject({ room: 2, no: 2, players: 0, consensus: false, summary: null })
    expect(dry.skips).toContainEqual(
      expect.objectContaining({ table: 'fpp_votes', id: 6, part: 'round' }),
    )
    // A new v9 room takes an id after v1's.
    const identity = await one<{ id: string }>(
      sql`SELECT pg_sequence_last_value(pg_get_serial_sequence('fpp."room"', 'id')::regclass) AS id`,
    )
    expect(Number(identity?.id)).toBe(13)
  })

  test("stat_daily holds v1's days under the job's names, and the job rolls such a day to the same counts", async () => {
    const rows = await query<{ metric: string; dimension: string; value: number }>(
      db,
      sql`SELECT metric, dimension, value FROM fpp.stat_daily WHERE day = '2025-11-03'
          AND metric <> ALL (${sql.raw(`ARRAY[${RETENTION.map((metric) => `'${metric}'`).join(', ')}]`)}) ORDER BY metric, dimension`,
    )
    expect(rows).toEqual([
      { metric: 'card_votes', dimension: 'fibonacci/2', value: 2 },
      { metric: 'card_votes', dimension: 'fibonacci/5', value: 1 },
      { metric: 'estimators', dimension: '', value: 4 },
      // The fourth user had only watched before: this is their first vote.
      { metric: 'estimators_new', dimension: '', value: 1 },
      { metric: 'events', dimension: 'CHANGED_ROOM_NAME', value: 1 },
      { metric: 'events', dimension: 'COPIED_ROOM_LINK', value: 2 },
      { metric: 'page_views', dimension: 'GUIDE', value: 1 },
      // The five rooms of the day have no round two voted in.
      { metric: 'rooms_activated', dimension: '', value: 0 },
      { metric: 'rooms_active', dimension: '', value: 2 },
      { metric: 'rooms_created', dimension: '', value: 5 },
      { metric: 'rounds', dimension: '', value: 2 },
      { metric: 'rounds_by_hour', dimension: '14', value: 1 },
      { metric: 'rounds_by_hour', dimension: '15', value: 1 },
      // The one reveal two or more voted in: 2 and 5, two positions apart. The other had one voter.
      { metric: 'rounds_by_spread', dimension: '2', value: 1 },
      { metric: 'rounds_by_voters', dimension: '2/split', value: 1 },
      { metric: 'rounds_consensus', dimension: '', value: 1 },
      { metric: 'spectator_seats', dimension: '', value: 0 },
      // One view that day: one visit, by a device of an unknown type, from a source that is no search or ad.
      { metric: 'visits', dimension: '', value: 1 },
      { metric: 'visits_by_country', dimension: 'DE', value: 1 },
      { metric: 'visits_by_device', dimension: 'other', value: 1 },
      { metric: 'visits_by_source', dimension: 'sites', value: 1 },
      { metric: 'votes', dimension: '', value: 3 },
    ])
    const days = await one<{ first: string; last: string; n: bigint }>(
      sql`SELECT min(day)::text AS first, max(day)::text AS last, count(*) AS n FROM fpp.stat_daily WHERE metric = 'rounds'`,
    )
    expect({ ...days, n: Number(days?.n) }).toEqual({
      first: '2024-03-04',
      last: '2026-11-20',
      n: 992,
    })
    const stored = await query<{ metric: string; dimension: string; value: number }>(
      db,
      sql`SELECT metric, dimension, value FROM fpp.stat_daily WHERE day = '2024-03-04'
          AND metric IN ('rounds', 'votes', 'rounds_consensus', 'rooms_activated', 'rooms_active', 'rounds_by_hour', 'rounds_by_voters', 'rounds_by_spread') ORDER BY metric, dimension`,
    )
    const rolled = (await db.run(computeDay('2024-03-04'))).filter((row) =>
      [
        'rounds',
        'votes',
        'rounds_consensus',
        'rooms_activated',
        'rooms_active',
        'rounds_by_hour',
        'rounds_by_voters',
        'rounds_by_spread',
      ].includes(row.metric),
    )
    expect(rolled).toEqual(stored)
  })

  test("the retention metrics of every v1 day are counted from v1's whole history, as the seed's comment counts them", async () => {
    const day = async (day: string) => {
      const rows = await query<{ metric: string; dimension: string; value: number }>(
        db,
        sql`SELECT metric, dimension, value FROM fpp.stat_daily WHERE day = ${day}::date`,
      )
      const level = (metric: string) =>
        rows.find((row) => row.metric === metric && row.dimension === '')?.value
      return {
        returned: level(METRIC.estimatorsReturned),
        returning30d: level(METRIC.estimatorsReturning30d),
        wtd: level(METRIC.estimatorsWtd),
        wtdReturning: level(METRIC.estimatorsWtdReturning),
        roomsReturned: level(METRIC.roomsReturned),
        roomsReturning30d: level(METRIC.roomsReturning30d),
        cohorts: Object.fromEntries(
          rows
            .filter((row) => row.metric === METRIC.cohortActive)
            .map((row) => [row.dimension, row.value]),
        ),
      }
    }
    const counts = (
      returned: number,
      returning30d: number,
      wtd: number,
      wtdReturning: number,
      roomsReturned: number,
      roomsReturning30d: number,
      cohorts: Record<string, number> = {},
    ) => ({ returned, returning30d, wtd, wtdReturning, roomsReturned, roomsReturning30d, cohorts })
    expect(await day('2025-01-06')).toEqual(counts(0, 0, 1, 0, 0, 0))
    expect(await day('2025-01-08')).toEqual(counts(1, 1, 2, 0, 0, 0))
    expect(await day('2025-01-31')).toEqual(counts(1, 2, 1, 1, 1, 1, { '2025-01': 2 }))
    // Thirty days end on the day: a device last seen on 2025-01-08 is in them on 2025-02-06 and out on 2025-02-07.
    expect(await day('2025-02-06')).toEqual(counts(0, 2, 0, 0, 0, 1))
    expect(await day('2025-02-07')).toEqual(counts(0, 1, 0, 0, 0, 1))
    // A third day is no return: it is the second one that counts once.
    expect(await day('2025-02-10')).toEqual(counts(0, 2, 2, 1, 1, 2))
    expect(await day('2025-02-28')).toEqual(
      counts(1, 3, 1, 1, 0, 2, { '2025-01': 1, '2025-02': 1 }),
    )
    expect(await day('2025-03-03')).toEqual(counts(0, 3, 1, 1, 0, 2))
    expect(await day('2025-03-31')).toEqual(counts(0, 1, 0, 0, 0, 1, { '2025-01': 1 }))
    // Further back than the 13 months of visitor_day: the first four users, first seen on 2024-03-04 and 2025-11-03.
    expect(await day('2025-11-03')).toEqual(counts(1, 3, 4, 3, 0, 1))
    expect(await day('2024-03-31')).toMatchObject({ cohorts: { '2024-03': 3 } })
    expect(await day('2025-11-30')).toMatchObject({ cohorts: { '2024-03': 3, '2025-11': 1 } })
    expect(await day('2026-11-20')).toMatchObject({ cohorts: { '2024-03': 1 } })

    // The cohorts are written for the last day of a month that has activity and for the dump's last day, no other day.
    const withCohorts = await query<{ day: string }>(
      db,
      sql`SELECT DISTINCT day::text AS day FROM fpp.stat_daily WHERE metric = ${METRIC.cohortActive} ORDER BY 1`,
    )
    expect(withCohorts.map((row) => row.day)).toEqual([
      '2024-03-31',
      '2025-01-31',
      '2025-02-28',
      '2025-03-31',
      '2025-11-30',
      '2026-11-20',
    ])
    // Every v1 day has the six levels, zeros included.
    const missing = await one<{ n: string }>(sql`
      SELECT count(*) AS n FROM (SELECT DISTINCT day FROM fpp.stat_daily WHERE metric = ${METRIC.rounds}) d
      CROSS JOIN unnest(ARRAY[${sql.join(
        RETENTION.filter((metric) => metric !== METRIC.cohortActive).map(
          (metric) => sql`${metric}`,
        ),
        sql`, `,
      )}]) AS m(metric)
      WHERE NOT EXISTS (SELECT 1 FROM fpp.stat_daily s WHERE s.day = d.day AND s.metric = m.metric AND s.dimension = '')`)
    expect(Number(missing?.n)).toBe(0)
  })

  test("a v1 user id's vote day is the visitor_day value the API writes for that device id", async () => {
    const imported = await query<{ day: string; visitor: string }>(
      db,
      sql`SELECT day::text AS day, encode(visitor, 'hex') AS visitor FROM fpp.visitor_day ORDER BY day, visitor`,
    )
    expect(imported.map((row) => row.day)).toEqual([
      '2025-11-03',
      '2025-11-03',
      '2025-11-03',
      '2025-11-03',
      '2026-11-19',
    ])
    const api = await startApi(cluster.url, await freePort(), { now: () => NOW.getTime() })
    try {
      const slug = await createRoom(api)
      const client = await TestClient.open(api.ws(slug))
      client.send({ ...hello({ name: 'Device' }), device: USERS[0] })
      const welcome = (await client.next('welcome')) as unknown as {
        view: { activity: { current: string } }
      }
      client.send({
        frame: 'cmd',
        id: 'v1',
        type: 'poker.vote',
        payload: { round: welcome.view.activity.current, card: '5' },
      })
      await client.next('ack', (frame) => frame.id === 'v1')
      await until(
        async () =>
          (await one(sql`SELECT 1 FROM fpp.visitor_day WHERE day = '2026-11-20'`)) !== undefined,
        'the visit of the day',
        10_000,
      )
      client.close()
      const written = await one<{ visitor: string }>(
        sql`SELECT encode(visitor, 'hex') AS visitor FROM fpp.visitor_day WHERE day = '2026-11-20'`,
      )
      expect(written?.visitor).toBe(imported.at(-1)?.visitor)
    } finally {
      await api.stop()
    }
  })

  test('no column after the import holds a device, a place (but the country in the visit counts), a referrer or a raw user id of the fixture', async () => {
    const columns = await query<{ table_name: string; column_name: string }>(
      db,
      sql`SELECT table_name, column_name FROM information_schema.columns
          WHERE table_schema = 'fpp' AND table_name <> '__drizzle_migrations'`,
    )
    expect(columns.length).toBeGreaterThan(30)
    for (const { table_name, column_name } of columns) {
      const column = sql.raw(`"${column_name}"`)
      const table = sql.raw(`fpp."${table_name}"`)
      // The visit counts name countries, never a person: that one dimension holds the fixture's `DE`.
      const aggregate =
        table_name === 'stat_daily' ? sql` AND metric <> 'visits_by_country'` : sql``
      const hits = await one<{ n: string }>(sql`
        SELECT count(*) AS n FROM ${table}
        WHERE (${column}::text LIKE '%MARKER%' OR ${column}::text = 'DE'
           OR ${column}::text LIKE ANY (ARRAY[${sql.join(
             USERS.map((user) => sql`${`%${user}%`}`),
             sql`, `,
           )}]))${aggregate}`)
      expect({ column: `${table_name}.${column_name}`, hits: Number(hits?.n) }).toEqual({
        column: `${table_name}.${column_name}`,
        hits: 0,
      })
    }
  })
})

describe('the API over the imported database', () => {
  test("GET /api/stats shows v1's own totals", async () => {
    const api = await startApi(cluster.url, await freePort(), { now: () => NOW.getTime() })
    try {
      // The v9 room counts once a rollup of its day runs, and the first tick of this process does that. Polling /stats
      // would not see it: its answer is kept for STATS_MAX_AGE_SECONDS and the test's clock does not move.
      await until(
        async () =>
          (await one(sql`SELECT 1 FROM fpp.stat_daily
            WHERE day = '2026-11-20' AND metric = ${METRIC.roomsCreated} AND dimension = '' AND value = 1`)) !==
          undefined,
        'the room created on the day',
        10_000,
      )
      const stats = (await (await api.http('/stats')).json()) as StatsBody
      // v1's own counting: 12 votes rows, 17 estimates in them, 13 rooms, 9 reveals with lowest equal to highest; plus the
      // room v9 opened above, whose vote was never revealed.
      expect(stats.totals).toEqual({
        rounds: 12,
        votes: 17,
        roomsCreated: 13 + 1,
        consensusRounds: 2,
        // The 17 estimates and the spectators of the votes rows: one on 2024-03-04, two on 2025-11-02.
        estimates: 17 + 3,
        // v1's four users; the v9 vote above is on v1's last day, which v1's count already covers.
        users: USERS.length,
      })
    } finally {
      await api.stop()
    }
  })

  test('a target that holds v9 rooms is refused unless told otherwise', async () => {
    // oxlint-disable-next-line typescript/await-thenable -- bun's rejects matchers return a promise that its types call void
    await expect(runImport({ ...options, apply: true })).rejects.toBeInstanceOf(ImportRefused)
    const allowed = await runImport({ ...options, allowOtherOrigins: true })
    expect(allowed.target.room.written).toBe(0)
  })
})

const SCRIPT = new URL('../../scripts/import-v1.ts', import.meta.url).pathname

describe('the replace import', () => {
  let target: TestDatabase
  let client: DbClient
  let base: ImportOptions
  let scratch: string

  const q = (statement: ReturnType<typeof sql>) => query<Record<string, unknown>>(client, statement)
  const fingerprint = async () => {
    const out: Record<string, { rows: number; sum: string }> = {}
    for (const table of [...TARGET_TABLES, 'room_snapshot']) {
      const [row] = await query<{ n: number; sum: string }>(
        client,
        sql`
        SELECT count(*)::int AS n, md5(coalesce(string_agg(t::text, ',' ORDER BY t::text), '')) AS sum
        FROM ${sql.raw(`fpp.${table}`)} t`,
      )
      out[table] = { rows: Number(row?.n), sum: String(row?.sum) }
    }
    return out
  }
  const script = async (env: Record<string, string>, ...flags: string[]) => {
    const child = Bun.spawn(
      [
        process.execPath,
        SCRIPT,
        '--dump',
        DUMP,
        '--report',
        join(scratch, 'report.json'),
        ...flags,
      ],
      {
        env: { DATABASE_URL: target.url, VISITOR_KEY: ENV.VISITOR_KEY, ...env },
        stdout: 'pipe',
        stderr: 'pipe',
      },
    )
    const [out, err, code] = await Promise.all([
      new Response(child.stdout).text(),
      new Response(child.stderr).text(),
      child.exited,
    ])
    return { out, err, code }
  }

  beforeAll(async () => {
    target = await startTestDatabase()
    client = await prepare(target.url)
    scratch = await mkdtemp(join(tmpdir(), 'import-v1-replace-'))
    base = { ...options, databaseUrl: target.url, replace: true, beta: true }
    // The beta's state: v9 rooms with their rounds, votes, snapshot, visitor days and daily rows. Room 1 has the id, and
    // its address the number, of v1's first room.
    await q(
      sql`INSERT INTO fpp.room (id, name) OVERRIDING SYSTEM VALUE VALUES (1, 'beta-one'), (500, 'beta-two')`,
    )
    await q(sql`INSERT INTO fpp.room_slug (slug, room_id, kind, is_primary, release_at) VALUES
      ('123456', 1, 'number', false, now() + interval '1 day'), ('beta-one', 1, 'name', true, now() + interval '1 day'),
      ('654321', 500, 'number', true, now() + interval '1 day')`)
    await q(sql`INSERT INTO fpp.topic (id, room_id, position, state) VALUES
      ('01934e2a-0000-7000-8000-000000000001', 1, 1, 'done'), ('01934e2a-0000-7000-8000-000000000002', 500, 1, 'done')`)
    await q(sql`INSERT INTO fpp.round (id, room_id, topic_id, no, attempt, deck, started_at, revealed_at, players, spectators,
        distribution, consensus, auto_reveal) VALUES
      ('01934e2a-0000-7000-8000-0000000000a1', 1, '01934e2a-0000-7000-8000-000000000001', 1, 1, '{}', now(), now(), 2, 0, '[]', true, false),
      ('01934e2a-0000-7000-8000-0000000000a2', 500, '01934e2a-0000-7000-8000-000000000002', 1, 1, '{}', now(), now(), 1, 0, '[]', false, false)`)
    await q(sql`INSERT INTO fpp.round_vote (round_id, seat, label, value) VALUES
      ('01934e2a-0000-7000-8000-0000000000a1', 0, '5', 5), ('01934e2a-0000-7000-8000-0000000000a1', 1, '8', 8),
      ('01934e2a-0000-7000-8000-0000000000a2', 0, '3', 3)`)
    await q(
      sql`INSERT INTO fpp.room_snapshot (room_id, epoch, updated_at, expires_at) VALUES (500, 1, now(), now() + interval '1 hour')`,
    )
    await q(sql`INSERT INTO fpp.visitor_day (day, visitor) VALUES
      ('2026-11-19', decode(repeat('ab', 16), 'hex')), ('2026-12-01', decode(repeat('cd', 16), 'hex'))`)
    await q(sql`INSERT INTO fpp.stat_daily (day, metric, dimension, value) VALUES
      ('2026-12-01', 'rounds', '', 9), ('2025-11-03', 'rounds', '', 9), ('2026-12-01', 'page_views', 'GUIDE', 3)`)
  }, 60_000)

  afterAll(async () => {
    await client?.close()
    await target?.stop()
    if (scratch) await rm(scratch, { recursive: true, force: true })
  })

  test('without FPP_BETA=1 it is refused with exit 2 naming the flag, and nothing changes', async () => {
    const before = await fingerprint()
    for (const flags of [['--replace'], ['--replace', '--apply']]) {
      const refused = await script({}, ...flags)
      expect(refused.code).toBe(2)
      expect(refused.err).toContain('FPP_BETA')
      expect(refused.err.trim().split('\n')).toHaveLength(1)
    }
    expect((await script({ FPP_BETA: '0' }, '--replace', '--apply')).code).toBe(2)
    // oxlint-disable-next-line typescript/await-thenable -- bun's rejects matchers return a promise that its types call void
    await expect(runImport({ ...base, beta: false, apply: true })).rejects.toBeInstanceOf(
      ReplaceRefused,
    )
    expect(await fingerprint()).toEqual(before)
  })

  test('a dump that did not complete is refused in dry run and apply, and a replace deletes nothing', async () => {
    const text = await Bun.file(DUMP).text()
    const cut = text.slice(0, text.lastIndexOf('-- Dump completed'))
    const before = await fingerprint()
    for (const apply of [false, true]) {
      // oxlint-disable-next-line typescript/await-thenable -- bun's rejects matchers return a promise that its types call void
      await expect(
        runImport({
          ...base,
          apply,
          dump: { name: 'cut.sql', stream: () => new Blob([cut]).stream() },
        }),
      ).rejects.toThrow('cut short')
    }
    expect(await fingerprint()).toEqual(before)
  })

  test('a failure in the writes rolls the whole replace back to the state before', async () => {
    const before = await fingerprint()
    await q(sql`ALTER TABLE fpp.stat_daily ADD CONSTRAINT replace_boom CHECK (false) NOT VALID`)
    try {
      // oxlint-disable-next-line typescript/await-thenable -- bun's rejects matchers return a promise that its types call void
      await expect(runImport({ ...base, apply: true })).rejects.toBeDefined()
    } finally {
      await q(sql`ALTER TABLE fpp.stat_daily DROP CONSTRAINT replace_boom`)
    }
    expect(await fingerprint()).toEqual(before)
  })

  test("apply with FPP_BETA=1 leaves exactly the fixture's rows, whatever the target held, and a dry run deletes nothing", async () => {
    const before = await fingerprint()
    expect(before['room']?.rows).toBe(2)
    const dry = await runImport({ ...base, apply: false })
    expect(dry.replace).toBe(true)
    expect(Object.values(dry.deleted).every((n) => n === 0)).toBe(true)
    expect(await fingerprint()).toEqual(before)

    const ran = await script({ FPP_BETA: '1' }, '--replace', '--apply')
    expect(ran.err).toBe('')
    expect(ran.code).toBe(0)
    const report = JSON.parse(await Bun.file(join(scratch, 'report.json')).text()) as ImportReport
    expect(report.deleted).toEqual({
      room_snapshot: 1,
      round_vote: 3,
      round: 2,
      topic: 2,
      room_slug: 3,
      room: 2,
      visitor_day: 2,
      stat_daily: 3,
    })
    expect(ran.out).toMatch(/deleted\s+rows/)
    // The script runs on the real clock, so the days `visitor_day` keeps differ from the fixture's present: all else is equal.
    for (const table of TARGET_TABLES) {
      expect(report.target[table].before).toBe(before[table]?.rows ?? -1)
      expect(report.target[table].after).toBe(report.target[table].planned)
      expect(report.target[table].written).toBe(report.target[table].planned)
      if (table !== 'visitor_day')
        expect(report.target[table].planned).toBe(dry.target[table].planned)
    }
    expect(report.target.room).toMatchObject({ planned: 13, after: 13 })
    expect(report.skips).toEqual(dry.skips)
    // Room 1 is v1's now, with v1's own addresses and no skip for its id or number.
    expect(await q(sql`SELECT origin, name FROM fpp.room WHERE id = 1`)).toEqual([
      { origin: 'v1', name: '123456' },
    ])
    expect(
      await q(sql`SELECT count(*)::int AS n FROM fpp.room WHERE origin <> 'v1' OR id = 500`),
    ).toEqual([{ n: 0 }])
    expect(
      await q(sql`SELECT room_id::int AS id FROM fpp.room_slug WHERE slug = '123456'`),
    ).toEqual([{ id: 1 }])
    expect(
      report.skips.filter((skip) => skip.part === 'room' || skip.reason.includes('target')),
    ).toEqual([])
    expect(await q(sql`SELECT count(*)::int AS n FROM fpp.room_snapshot`)).toEqual([{ n: 0 }])
    expect(
      await q(sql`SELECT count(*)::int AS n FROM fpp.stat_daily WHERE day = '2026-12-01'`),
    ).toEqual([{ n: 0 }])
  })

  test('a second replace apply leaves every table count and checksum equal', async () => {
    const first = await runImport({ ...base, apply: true })
    expect(first.deleted.room).toBe(13)
    for (const table of TARGET_TABLES)
      expect(first.target[table].after).toBe(first.target[table].planned)
    const once = await fingerprint()
    const second = await runImport({ ...base, apply: true })
    expect(
      TARGET_TABLES.map((table) => second.deleted[table as keyof typeof second.deleted]),
    ).toEqual(TARGET_TABLES.map((table) => once[table]?.rows ?? -1))
    expect(await fingerprint()).toEqual(once)
  })
})
