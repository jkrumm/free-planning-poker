/**
 * The daily rollup behind the public statistics (docs/v9/ARCHITECTURE.md, Data model: `stat_daily`): one UTC day is
 * computed from `round`, `round_vote`, `room` and `visitor_day`, and the rows the job owns for that day are replaced
 * in one transaction, so a day computed twice leaves the same rows. The open tables are in no table, so their daily
 * peak is raised from samples instead (`recordOpenTables`). `readStats` and `readHistory` answer the public figures and the daily series from the rollups
 * and those peaks. The metric names are in `stat-metrics.ts`.
 */
import type { StatsHistoryBody } from '@fpp/room-core/http'
import { and, eq, inArray, sql, type SQL } from 'drizzle-orm'
import * as Effect from 'effect/Effect'
import { Transactions } from 'basalt-server/effect'
import { Db } from './client.ts'
import { statDaily } from './schema.ts'
import {
  addDays,
  daysFrom,
  type DayRange,
  isoWeekday,
  mondayOf,
  monthsApart,
  completeWeeks,
  workingWeeks,
} from '../core/stat-calendar.ts'
import {
  AGREED,
  agreementOf,
  type AgreementRound,
  SPREAD_BUCKETS,
  type SpreadBucket,
  VOTER_BUCKETS,
  type VoterBucket,
  SPLIT,
} from '../core/stat-agreement.ts'
import {
  ACTIVATION_DAYS,
  ACTIVATION_VOTERS,
  CUSTOM_DECK,
  cardDimension,
  hourDimension,
  JOB_METRICS,
  METRIC,
} from '../core/stat-metrics.ts'
import { rowsOf } from './sql.ts'

export type StatRow = {
  readonly metric: string
  readonly dimension: string
  readonly value: number
}

/** The two-integer key of the rollup's advisory lock: this application's namespace, then the job. */
const LOCK_NAMESPACE = 1_718_775_904
const LOCK_ROLLUP = 1

/** From midnight UTC of `day` up to, not including, midnight UTC of the next: independent of the session's time zone. */
const span = (day: string) => ({
  from: sql`(${day}::date)::timestamp AT TIME ZONE 'UTC'`,
  to: sql`((${day}::date + 1)::timestamp AT TIME ZONE 'UTC')`,
})

/**
 * A jsonb column read as the array or object it holds. Rows written before migration 0003, and by the release that
 * ran beside it, hold a JSON string (`jsonb_typeof` is `string`); the statement accepts both. Contract step: drop this
 * once no release that writes strings can run (docs/v9/evidence/stats-rollups.md).
 */
const unwrapped = (column: SQL) =>
  sql`(CASE WHEN jsonb_typeof(${column}) = 'string' THEN (${column} #>> '{}')::jsonb ELSE ${column} END)`

const num = (value: unknown): number => Number(value ?? 0)

/**
 * The rooms created on `day` that are activated (`rooms_activated`). A round's voters are the votes of its distribution,
 * or of v1's summary for an imported one.
 */
const countActivated = (day: string) =>
  Effect.gen(function* () {
    const db = yield* Db
    const { from, to } = span(day)
    const until = span(addDays(day, ACTIVATION_DAYS - 1)).to
    const [row] = rowsOf<{ rooms: unknown }>(
      yield* db.execute(sql`
      SELECT count(*) AS rooms FROM fpp.room m
      WHERE m.created_at >= ${from} AND m.created_at < ${to} AND EXISTS (
        SELECT 1 FROM fpp.round r
        WHERE r.room_id = m.id AND r.revealed_at >= ${from} AND r.revealed_at < ${until}
          AND coalesce((${unwrapped(sql`r.summary`)}->>'count')::int,
                (SELECT sum((e->>'count')::int) FROM jsonb_array_elements(${unwrapped(sql`r.distribution`)}) AS e))
              >= ${ACTIVATION_VOTERS})`),
    )
    return num(row?.rooms)
  }).pipe(Effect.orDie)

/** Every metric the job owns for one day, from the stored history. A day always has the scalar rows, a zero included. */
export const computeDay = (day: string) =>
  Effect.gen(function* () {
    const db = yield* Db
    const { from, to } = span(day)
    const query = (statement: SQL) =>
      Effect.map(db.execute(statement), (result) => rowsOf<Record<string, unknown>>(result))
    const [rounds = {}] = yield* query(sql`
    SELECT count(*) AS rounds, count(*) FILTER (WHERE consensus) AS consensus, count(DISTINCT room_id) AS rooms,
           coalesce(sum(spectators), 0) AS spectators
    FROM fpp.round WHERE revealed_at >= ${from} AND revealed_at < ${to}`)
    const played = yield* query(sql`
    SELECT ${unwrapped(sql`deck`)}->>'id' AS deck, consensus,
           ${unwrapped(sql`distribution`)} AS distribution, ${unwrapped(sql`summary`)} AS summary
    FROM fpp.round WHERE revealed_at >= ${from} AND revealed_at < ${to}`)
    const hours = yield* query(sql`
    SELECT extract(hour FROM revealed_at AT TIME ZONE 'UTC')::int AS hour, count(*) AS rounds
    FROM fpp.round WHERE revealed_at >= ${from} AND revealed_at < ${to} GROUP BY 1`)
    // A round imported from v1 has no round_vote rows: its votes are the count of its summary.
    const [votes = {}] = yield* query(sql`
    SELECT (SELECT count(*) FROM fpp.round_vote v JOIN fpp.round r ON r.id = v.round_id
            WHERE r.revealed_at >= ${from} AND r.revealed_at < ${to})
         + (SELECT coalesce(sum((${unwrapped(sql`summary`)}->>'count')::int), 0) FROM fpp.round
            WHERE summary IS NOT NULL AND revealed_at >= ${from} AND revealed_at < ${to}) AS votes`)
    const cards = yield* query(sql`
    SELECT ${unwrapped(sql`r.deck`)}->>'id' AS deck, e->>'label' AS label, sum((e->>'count')::int) AS votes
    FROM fpp.round r, jsonb_array_elements(${unwrapped(sql`r.distribution`)}) AS e
    WHERE r.revealed_at >= ${from} AND r.revealed_at < ${to} GROUP BY 1, 2`)
    const [created = {}] = yield* query(sql`
    SELECT count(*) AS rooms FROM fpp.room
    WHERE created_at >= ${from} AND created_at < ${to}`)
    const activated = yield* countActivated(day)
    const [devices = {}] = yield* query(sql`
    SELECT count(*) AS estimators,
           count(*) FILTER (WHERE NOT EXISTS (
             SELECT 1 FROM fpp.visitor_day p WHERE p.visitor = v.visitor AND p.day < v.day)) AS fresh
    FROM fpp.visitor_day v WHERE v.day = ${day}::date`)
    // Retention. A device is known by 13 months of visitor_day, a room by all of round. Every figure is as of the day:
    // nothing after it is read, so a day rolled again after later days exist gives the same rows.
    const [deviceReturns = {}] = yield* query(sql`
    SELECT
      (SELECT count(*) FROM fpp.visitor_day v WHERE v.day = ${day}::date
         AND (SELECT count(*) FROM fpp.visitor_day p WHERE p.visitor = v.visitor AND p.day < v.day) = 1) AS returned,
      (SELECT count(*) FROM (SELECT DISTINCT visitor FROM fpp.visitor_day
                             WHERE day >= ${day}::date - 29 AND day <= ${day}::date) w
         WHERE (SELECT count(*) FROM fpp.visitor_day p WHERE p.visitor = w.visitor AND p.day <= ${day}::date) >= 2) AS returning`)
    const [roomReturns = {}] = yield* query(sql`
    SELECT
      (SELECT count(*) FROM (SELECT DISTINCT room_id FROM fpp.round WHERE revealed_at >= ${from} AND revealed_at < ${to}) t
         WHERE (SELECT count(DISTINCT (r.revealed_at AT TIME ZONE 'UTC')::date) FROM fpp.round r
                WHERE r.room_id = t.room_id AND r.revealed_at < ${from}) = 1) AS returned,
      (SELECT count(*) FROM (SELECT DISTINCT room_id FROM fpp.round
                             WHERE revealed_at >= (((${day}::date - 29)::timestamp) AT TIME ZONE 'UTC') AND revealed_at < ${to}) t
         WHERE (SELECT count(DISTINCT (r.revealed_at AT TIME ZONE 'UTC')::date) FROM fpp.round r
                WHERE r.room_id = t.room_id AND r.revealed_at < ${to}) >= 2) AS returning`)
    const [week = {}] = yield* query(sql`
    SELECT count(DISTINCT v.visitor) AS devices,
           count(DISTINCT v.visitor) FILTER (WHERE EXISTS (
             SELECT 1 FROM fpp.visitor_day p WHERE p.visitor = v.visitor AND p.day < date_trunc('week', ${day}::date)::date)) AS returning
    FROM fpp.visitor_day v WHERE v.day >= date_trunc('week', ${day}::date)::date AND v.day <= ${day}::date`)
    const cohorts = yield* query(sql`
    SELECT to_char(c.first, 'YYYY-MM') AS cohort, count(*) AS devices
    FROM (SELECT DISTINCT visitor FROM fpp.visitor_day
          WHERE day >= date_trunc('month', ${day}::date)::date AND day <= ${day}::date) a
    CROSS JOIN LATERAL (SELECT min(p.day) AS first FROM fpp.visitor_day p WHERE p.visitor = a.visitor AND p.day <= ${day}::date) c
    WHERE c.first >= (date_trunc('month', ${day}::date) - interval '12 months')::date
    GROUP BY 1`)
    const out: StatRow[] = [
      { metric: METRIC.rounds, dimension: '', value: num(rounds['rounds']) },
      { metric: METRIC.votes, dimension: '', value: num(votes['votes']) },
      { metric: METRIC.spectatorSeats, dimension: '', value: num(rounds['spectators']) },
      { metric: METRIC.roundsConsensus, dimension: '', value: num(rounds['consensus']) },
      { metric: METRIC.roomsCreated, dimension: '', value: num(created['rooms']) },
      { metric: METRIC.roomsActivated, dimension: '', value: activated },
      { metric: METRIC.roomsActive, dimension: '', value: num(rounds['rooms']) },
      { metric: METRIC.estimators, dimension: '', value: num(devices['estimators']) },
      { metric: METRIC.estimatorsNew, dimension: '', value: num(devices['fresh']) },
      { metric: METRIC.estimatorsReturned, dimension: '', value: num(deviceReturns['returned']) },
      { metric: METRIC.roomsReturned, dimension: '', value: num(roomReturns['returned']) },
      {
        metric: METRIC.estimatorsReturning30d,
        dimension: '',
        value: num(deviceReturns['returning']),
      },
      { metric: METRIC.roomsReturning30d, dimension: '', value: num(roomReturns['returning']) },
      { metric: METRIC.estimatorsWtd, dimension: '', value: num(week['devices']) },
      { metric: METRIC.estimatorsWtdReturning, dimension: '', value: num(week['returning']) },
    ]
    for (const cohort of cohorts)
      out.push({
        metric: METRIC.cohortActive,
        dimension: String(cohort['cohort']),
        value: num(cohort['devices']),
      })
    for (const hour of hours)
      out.push({
        metric: METRIC.roundsByHour,
        dimension: hourDimension(num(hour['hour'])),
        value: num(hour['rounds']),
      })
    const byVoters = new Map<string, number>()
    const bySpread = new Map<string, number>()
    const count = (totals: Map<string, number>, dimension: string | null) => {
      if (dimension !== null) totals.set(dimension, (totals.get(dimension) ?? 0) + 1)
    }
    for (const round of played) {
      const of = agreementOf(round as AgreementRound)
      count(byVoters, of.voters)
      count(bySpread, of.spread)
    }
    for (const [dimension, value] of byVoters)
      out.push({ metric: METRIC.roundsByVoters, dimension, value })
    for (const [dimension, value] of bySpread)
      out.push({ metric: METRIC.roundsBySpread, dimension, value })
    const cardTotals = new Map<string, number>()
    for (const card of cards) {
      const dimension = cardDimension(String(card['deck']), String(card['label']))
      cardTotals.set(dimension, (cardTotals.get(dimension) ?? 0) + num(card['votes']))
    }
    for (const [dimension, value] of cardTotals)
      out.push({ metric: METRIC.cardVotes, dimension, value })
    return out.toSorted(
      (a, b) => a.metric.localeCompare(b.metric) || a.dimension.localeCompare(b.dimension),
    )
  }).pipe(Effect.orDie)

/** Replaces the rows the job owns for `day`; rows of another owner stay. Run it inside a transaction. */
const replaceDay = (args: { readonly day: string; readonly rows: readonly StatRow[] }) =>
  Effect.gen(function* () {
    const db = yield* Db
    yield* db
      .delete(statDaily)
      .where(and(eq(statDaily.day, args.day), inArray(statDaily.metric, [...JOB_METRICS])))
    if (args.rows.length === 0) return
    yield* db.insert(statDaily).values(args.rows.map((row) => ({ ...row, day: args.day })))
  })

export type ComputeDay = (day: string) => Effect.Effect<StatRow[], never, Db>

/**
 * Runs `work` in one transaction under the rollup's advisory lock, so that two API containers overlapping in a handoff do
 * not both work: the one that cannot take the lock returns `false` at once and does nothing.
 */
const locked = <E, R>(work: Effect.Effect<void, E, R>) =>
  Effect.gen(function* () {
    const transactions = yield* Transactions
    return yield* transactions.run(
      Effect.gen(function* () {
        const db = yield* Db
        const [lock] = rowsOf<{ locked: boolean }>(
          yield* db.execute(
            sql`SELECT pg_try_advisory_xact_lock(${LOCK_NAMESPACE}, ${LOCK_ROLLUP}) AS locked`,
          ),
        )
        if (lock?.locked !== true) return false
        yield* work
        return true
      }),
    )
  }).pipe(Effect.orDie)

/** Rolls one day. */
export const rollupDay = (args: { readonly day: string; readonly compute?: ComputeDay }) =>
  locked(
    Effect.gen(function* () {
      const rows = yield* (args.compute ?? computeDay)(args.day)
      yield* replaceDay({ day: args.day, rows })
    }),
  )

/**
 * Counts `rooms_activated` again for those of `days` that are rolled, and touches no other metric: a room may activate
 * after its day was rolled for the last time.
 */
export const rollupActivation = (days: readonly string[]) =>
  locked(
    Effect.gen(function* () {
      const db = yield* Db
      for (const day of days) {
        const value = yield* countActivated(day)
        yield* db.execute(sql`
          INSERT INTO fpp.stat_daily (day, metric, dimension, value)
          SELECT ${day}::date, ${METRIC.roomsActivated}, '', ${value}::float8
          WHERE EXISTS (SELECT 1 FROM fpp.stat_daily
                        WHERE day = ${day}::date AND metric = ${METRIC.rounds} AND dimension = '')
          ON CONFLICT (day, metric, dimension) DO UPDATE SET value = excluded.value`)
      }
    }),
  )

export type DayCounts = {
  readonly rooms: number
  readonly rounds: number
  readonly estimators: number
}

/** A rolled day's counts from `stat_daily`; `rooms` are those with a revealed round. Undefined for a day not rolled. */
export const readDayCounts = (day: string) =>
  Effect.gen(function* () {
    const db = yield* Db
    const rows = rowsOf<{ metric: string; value: unknown }>(
      yield* db.execute(sql`
      SELECT metric, value FROM fpp.stat_daily
      WHERE day = ${day}::date AND dimension = ''
        AND metric IN (${METRIC.roomsActive}, ${METRIC.rounds}, ${METRIC.estimators})`),
    )
    const of = (metric: string) => num(rows.find((row) => row.metric === metric)?.value)
    if (!rows.some((row) => row.metric === METRIC.rounds)) return undefined
    return {
      rooms: of(METRIC.roomsActive),
      rounds: of(METRIC.rounds),
      estimators: of(METRIC.estimators),
    } satisfies DayCounts
  }).pipe(Effect.orDie)

/** Raises `day`'s peak of open tables to `open` where it is higher; one statement, so two containers can both write. */
export const recordOpenTables = (args: { readonly day: string; readonly open: number }) =>
  Effect.gen(function* () {
    const db = yield* Db
    yield* db.execute(sql`
    INSERT INTO fpp.stat_daily AS s (day, metric, dimension, value)
    VALUES (${args.day}::date, ${METRIC.tablesOpenPeak}, '', ${args.open})
    ON CONFLICT (day, metric, dimension) DO UPDATE SET value = greatest(s.value, excluded.value)`)
  }).pipe(Effect.orDie)

/**
 * The first day a tick rolls: the latest day that has a `rounds` row (rolled again, as it may be half done), else the
 * first day any source holds, else today. Days after it up to today are rolled one by one, so a stopped job catches up and
 * on the first tick of a new day yesterday is rolled once more. Days the importer filled are older and stay as they are.
 */
export const firstDayToRoll = (today: string) =>
  Effect.gen(function* () {
    const db = yield* Db
    const [rolled] = rowsOf<{ day: string | null }>(
      yield* db.execute(sql`
      SELECT max(day)::text AS day FROM fpp.stat_daily
      WHERE metric = ${METRIC.rounds} AND dimension = '' AND day <= ${today}::date`),
    )
    if (typeof rolled?.day === 'string') return rolled.day
    const [first] = rowsOf<{ day: string | null }>(
      yield* db.execute(sql`
      SELECT least(
        (SELECT (min(revealed_at) AT TIME ZONE 'UTC')::date FROM fpp.round),
        (SELECT min(day) FROM fpp.visitor_day),
        (SELECT (min(created_at) AT TIME ZONE 'UTC')::date FROM fpp.room WHERE origin = 'v9')
      )::text AS day`),
    )
    const day = first?.day ?? today
    return day < today ? day : today
  }).pipe(Effect.orDie)

/** Statements of `readStats` in flight at once. */
const STATS_READS = 4
/** Weeks of the `weeks` list, and the days of the heatmap and the week-over-week figures. */
const WEEKS_SHOWN = 52
/** Days of the rooms created and activated, today included: eight weeks. */
const ACTIVATION_DAYS_SHOWN = 56
/** Days of the open tables' peaks, today included. */
const PEAK_DAYS_SHOWN = 30

export type WeekFigures = {
  readonly rounds: number
  readonly votes: number
  readonly roomsCreated: number
  readonly estimatorsNew: number
}
export type Comparison = {
  readonly current: DayRange & WeekFigures
  readonly previous: DayRange & WeekFigures
  /** Relative change, `(current - previous) / previous`; null when the previous span has none. */
  readonly change: { readonly [K in keyof WeekFigures]: number | null }
}
export type WeekOverWeek = Comparison & { readonly workingDays: number }

export type RolledStats = {
  readonly totals: Pick<WeekFigures, 'rounds' | 'votes' | 'roomsCreated'> & {
    readonly consensusRounds: number
    /** `votes` plus the spectators of the revealed rounds. */
    readonly estimates: number
    /** Absent until an import has stored v1's count. */
    readonly users?: number
  }
  readonly consensusRate: number | null
  readonly agreement: {
    readonly byVoters: { voters: VoterBucket; rounds: number; agreed: number }[]
    readonly bySpread: { apart: SpreadBucket; rounds: number }[]
  }
  readonly last7: Comparison
  readonly weeks: { week: string; rounds: number; consensus: number }[]
  readonly cards: { deck: string; label: string; votes: number }[]
  readonly heatmap: { weekday: number; hour: number; rounds: number }[]
  readonly weekOverWeek: WeekOverWeek
  readonly tablesOpenByDay: { day: string; peak: number }[]
  readonly activationByDay: { day: string; created: number; activated: number }[]
}

const figures = (
  rows: readonly { day: string; metric: string; value: number }[],
  range: DayRange,
) => {
  const sum = (metric: string) =>
    rows
      .filter((row) => row.metric === metric && row.day >= range.from && row.day <= range.to)
      .reduce((total, row) => total + row.value, 0)
  return {
    ...range,
    rounds: sum(METRIC.rounds),
    votes: sum(METRIC.votes),
    roomsCreated: sum(METRIC.roomsCreated),
    estimatorsNew: sum(METRIC.estimatorsNew),
  }
}

const change = (current: number, previous: number): number | null =>
  previous === 0 ? null : (current - previous) / previous

const comparison = (
  rows: Parameters<typeof figures>[0],
  spans: { readonly current: DayRange; readonly previous: DayRange },
): Comparison => {
  const current = figures(rows, spans.current)
  const previous = figures(rows, spans.previous)
  return {
    current,
    previous,
    change: {
      rounds: change(current.rounds, previous.rounds),
      votes: change(current.votes, previous.votes),
      roomsCreated: change(current.roomsCreated, previous.roomsCreated),
      estimatorsNew: change(current.estimatorsNew, previous.estimatorsNew),
    },
  }
}

/** The public figures, from `stat_daily` only. `today` is the UTC day the answer is for. */
export const readStats = (args: { readonly today: string }) =>
  Effect.gen(function* () {
    const db = yield* Db
    const firstWeek = addDays(mondayOf(args.today), -7 * (WEEKS_SHOWN - 1))
    const spans = workingWeeks(args.today)
    const complete = completeWeeks(args.today)
    const recentFrom =
      complete.previous.from < spans.previous.from ? complete.previous.from : spans.previous.from
    const query = (statement: SQL) =>
      Effect.map(db.execute(statement), (result) => rowsOf<Record<string, unknown>>(result))
    // Independent reads, side by side: a cold answer waits for the slowest ones, not for their sum. The bound leaves
    // connections of the pool to the rooms' writes.
    const { totals, agreed, userRows, weekly, cards, heat, recent, activation, peaks } =
      yield* Effect.all(
        {
          totals: query(sql`
    SELECT metric, sum(value) AS value FROM fpp.stat_daily
    WHERE dimension = '' AND metric IN (${METRIC.rounds}, ${METRIC.votes}, ${METRIC.spectatorSeats}, ${METRIC.roomsCreated})
    GROUP BY metric`),
          agreed: query(sql`
    SELECT metric, dimension, sum(value) AS value FROM fpp.stat_daily
    WHERE metric IN (${METRIC.roundsByVoters}, ${METRIC.roundsBySpread})
    GROUP BY metric, dimension`),
          // v1's count of its users and the new devices of the days after the import's last one. Without an import there is no
          // row and no figure.
          userRows: query(sql`
    SELECT v.value + (SELECT coalesce(sum(n.value), 0) FROM fpp.stat_daily n
                      WHERE n.metric = ${METRIC.estimatorsNew} AND n.dimension = '' AND n.day > v.day) AS users
    FROM fpp.stat_daily v WHERE v.metric = ${METRIC.v1Users} AND v.dimension = ''
    ORDER BY v.day DESC LIMIT 1`),
          weekly: query(sql`
    SELECT to_char(date_trunc('week', day::timestamp), 'YYYY-MM-DD') AS week, metric, sum(value) AS value
    FROM fpp.stat_daily
    WHERE (metric = ${METRIC.rounds} AND dimension = ''
           OR metric = ${METRIC.roundsByVoters} AND split_part(dimension, '/', 2) = ${AGREED})
      AND day >= ${firstWeek}::date
    GROUP BY 1, 2`),
          cards: query(sql`
    SELECT split_part(dimension, '/', 1) AS deck, substr(dimension, strpos(dimension, '/') + 1) AS label, sum(value) AS value
    FROM fpp.stat_daily WHERE metric = ${METRIC.cardVotes} GROUP BY dimension`),
          heat: query(sql`
    SELECT extract(isodow FROM day)::int AS weekday, dimension AS hour, sum(value) AS value
    FROM fpp.stat_daily WHERE metric = ${METRIC.roundsByHour} AND day >= ${firstWeek}::date
    GROUP BY 1, 2`),
          recent: query(sql`
    SELECT day::text AS day, metric, value FROM fpp.stat_daily
    WHERE dimension = '' AND metric IN (${METRIC.rounds}, ${METRIC.votes}, ${METRIC.roomsCreated}, ${METRIC.estimatorsNew})
      AND day >= ${recentFrom}::date AND day <= ${args.today}::date`),
          activation: query(sql`
    SELECT a.day::text AS day, c.value AS created, a.value AS activated
    FROM fpp.stat_daily a
    JOIN fpp.stat_daily c ON c.day = a.day AND c.metric = ${METRIC.roomsCreated} AND c.dimension = ''
    WHERE a.metric = ${METRIC.roomsActivated} AND a.dimension = ''
      AND a.day >= ${addDays(args.today, 1 - ACTIVATION_DAYS_SHOWN)}::date AND a.day <= ${args.today}::date
    ORDER BY a.day`),
          peaks: query(sql`
    SELECT day::text AS day, value FROM fpp.stat_daily
    WHERE metric = ${METRIC.tablesOpenPeak} AND dimension = ''
      AND day >= ${addDays(args.today, 1 - PEAK_DAYS_SHOWN)}::date AND day <= ${args.today}::date
    ORDER BY day`),
        },
        { concurrency: STATS_READS },
      )
    const [users] = userRows

    const total = (metric: string) => num(totals.find((row) => row['metric'] === metric)?.['value'])
    const rounds = total(METRIC.rounds)
    const agreement = (metric: string, dimension: string) =>
      num(
        agreed.find((row) => row['metric'] === metric && row['dimension'] === dimension)?.['value'],
      )
    const byVoters = VOTER_BUCKETS.map((voters) => {
      const together = agreement(METRIC.roundsByVoters, `${voters}/${AGREED}`)
      const apart = agreement(METRIC.roundsByVoters, `${voters}/${SPLIT}`)
      return { voters, rounds: together + apart, agreed: together }
    })
    const bySpread = SPREAD_BUCKETS.map((apart) => ({
      apart,
      rounds: agreement(METRIC.roundsBySpread, apart),
    }))
    // The consensus rate is over the rounds two or more voted in: one voter cannot disagree.
    const compared = byVoters.reduce((sum, row) => sum + row.rounds, 0)
    const consensusRounds = byVoters.reduce((sum, row) => sum + row.agreed, 0)

    const weeks = Array.from({ length: WEEKS_SHOWN }, (_, index) => {
      const week = addDays(firstWeek, 7 * index)
      const of = (metric: string) =>
        num(weekly.find((row) => row['week'] === week && row['metric'] === metric)?.['value'])
      return { week, rounds: of(METRIC.rounds), consensus: of(METRIC.roundsByVoters) }
    })

    const heatmap = Array.from({ length: 7 * 24 }, (_, index) => {
      const weekday = Math.floor(index / 24) + 1
      const hour = index % 24
      const key = hourDimension(hour)
      const cell = heat.find((row) => num(row['weekday']) === weekday && row['hour'] === key)
      return { weekday, hour, rounds: num(cell?.['value']) }
    })

    const recentRows = recent.map((row) => ({
      day: String(row['day']),
      metric: String(row['metric']),
      value: num(row['value']),
    }))

    return {
      totals: {
        rounds,
        votes: total(METRIC.votes),
        roomsCreated: total(METRIC.roomsCreated),
        consensusRounds,
        estimates: total(METRIC.votes) + total(METRIC.spectatorSeats),
        ...(users === undefined ? {} : { users: num(users['users']) }),
      },
      consensusRate: compared === 0 ? null : consensusRounds / compared,
      agreement: { byVoters, bySpread },
      last7: comparison(recentRows, complete),
      weeks,
      cards: cards
        .filter((row) => row['label'] !== '' && row['deck'] !== CUSTOM_DECK)
        .map((row) => ({
          deck: String(row['deck']),
          label: String(row['label']),
          votes: num(row['value']),
        }))
        .toSorted(
          (a, b) =>
            a.deck.localeCompare(b.deck) || b.votes - a.votes || a.label.localeCompare(b.label),
        ),
      heatmap,
      activationByDay: activation.map((row) => ({
        day: String(row['day']),
        created: num(row['created']),
        activated: num(row['activated']),
      })),
      tablesOpenByDay: peaks.map((row) => ({ day: String(row['day']), peak: num(row['value']) })),
      weekOverWeek: { workingDays: spans.workingDays, ...comparison(recentRows, spans) },
    } satisfies RolledStats
  }).pipe(Effect.orDie)

/** The daily figures of the series, by the name the answer gives them. */
const DAILY = {
  rounds: METRIC.rounds,
  votes: METRIC.votes,
  estimatorsNew: METRIC.estimatorsNew,
  roomsCreated: METRIC.roomsCreated,
  estimatorsReturned: METRIC.estimatorsReturned,
  roomsReturned: METRIC.roomsReturned,
  estimatorsReturning30d: METRIC.estimatorsReturning30d,
  roomsReturning30d: METRIC.roomsReturning30d,
} as const

type DailyKey = keyof typeof DAILY

/**
 * The series from the first day with a rounds row to the latest one up to `today`, the last rolled day: a day the job
 * has not reached yet is not in the series, so nothing falls to 0 after midnight. A week carries its latest day's figure,
 * a cohort its month's latest count. A cohort is counted in its own month and the
 * twelve after it: outside that window the job writes nothing, so the answer says null.
 */
export const readHistory = (args: { readonly today: string }) =>
  Effect.gen(function* () {
    const db = yield* Db
    const query = (statement: SQL) =>
      Effect.map(db.execute(statement), (result) => rowsOf<Record<string, unknown>>(result))
    const [rolled = {}] = yield* query(sql`
    SELECT min(day)::text AS first, max(day)::text AS last FROM fpp.stat_daily
    WHERE metric = ${METRIC.rounds} AND dimension = '' AND day <= ${args.today}::date`)
    const from = typeof rolled['first'] === 'string' ? rolled['first'] : args.today
    // Nothing rolled yet: no days at all.
    const to = typeof rolled['last'] === 'string' ? rolled['last'] : addDays(from, -1)
    const days = daysFrom(from, to)
    const indexOf = new Map<string, number>(days.map((day, index) => [day, index]))
    const keys = Object.keys(DAILY) as DailyKey[]
    const daily = Object.fromEntries(keys.map((key) => [key, days.map(() => 0)])) as Record<
      DailyKey,
      number[]
    >
    const keyOf = new Map<string, DailyKey>(keys.map((key) => [DAILY[key], key]))
    const dailyRows = yield* query(sql`
    SELECT day::text AS day, metric, value FROM fpp.stat_daily
    WHERE dimension = '' AND day >= ${from}::date AND day <= ${to}::date
      AND metric IN (${sql.join(
        Object.values(DAILY).map((metric) => sql`${metric}`),
        sql`, `,
      )})`)
    for (const row of dailyRows) {
      const index = indexOf.get(String(row['day']))
      const key = keyOf.get(String(row['metric']))
      if (index !== undefined && key !== undefined) daily[key][index] = num(row['value'])
    }

    const weekStarts =
      days.length === 0 ? [] : daysFrom(mondayOf(from), to).filter((day) => isoWeekday(day) === 1)
    const weeklyRows = yield* query(sql`
    SELECT DISTINCT ON (s.week, s.metric) s.week::text AS week, s.metric, s.value
    FROM (SELECT day, metric, value, date_trunc('week', day::timestamp)::date AS week
          FROM fpp.stat_daily
          WHERE dimension = '' AND day >= ${from}::date AND day <= ${to}::date
            AND metric IN (${METRIC.estimatorsWtd}, ${METRIC.estimatorsWtdReturning})) s
    ORDER BY s.week, s.metric, s.day DESC`)
    const latestWeek = new Map<string, number>(
      weeklyRows.map((row) => [
        String(row['week']) + '|' + String(row['metric']),
        num(row['value']),
      ]),
    )
    const weekOf = (metric: string) =>
      weekStarts.map((week) => latestWeek.get(week + '|' + metric) ?? 0)

    const sizes = new Map<string, number>()
    days.forEach((day, index) => {
      const month = day.slice(0, 7)
      sizes.set(month, (sizes.get(month) ?? 0) + (daily.estimatorsNew[index] ?? 0))
    })
    const months = [...sizes.keys()]
    const cohortRows = yield* query(sql`
    SELECT DISTINCT ON (to_char(day, 'YYYY-MM'), dimension) to_char(day, 'YYYY-MM') AS month,
           dimension AS cohort, value
    FROM fpp.stat_daily
    WHERE metric = ${METRIC.cohortActive} AND day >= ${from}::date AND day <= ${to}::date
    ORDER BY to_char(day, 'YYYY-MM'), dimension, day DESC`)
    const latestCohort = new Map<string, number>(
      cohortRows.map((row) => [
        String(row['month']) + '|' + String(row['cohort']),
        num(row['value']),
      ]),
    )
    const cohorts = [...new Set(cohortRows.map((row) => String(row['cohort'])))]
      .toSorted()
      .map((cohort) => ({
        cohort,
        active: months.map((month) => {
          const count = latestCohort.get(month + '|' + cohort)
          if (count !== undefined) return count
          const apart = monthsApart(cohort, month)
          return apart >= 0 && apart <= 12 ? 0 : null
        }),
      }))

    return {
      days: { from, ...daily },
      weeks: {
        from: mondayOf(from),
        estimatorsWtd: weekOf(METRIC.estimatorsWtd),
        estimatorsWtdReturning: weekOf(METRIC.estimatorsWtdReturning),
      },
      months: {
        from: from.slice(0, 7),
        size: months.map((month) => sizes.get(month) ?? 0),
        cohorts,
      },
    } satisfies Pick<StatsHistoryBody, 'days' | 'weeks' | 'months'>
  }).pipe(Effect.orDie)
