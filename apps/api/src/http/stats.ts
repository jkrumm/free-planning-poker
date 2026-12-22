/**
 * `GET /api/stats` and `GET /api/stats/history` (docs/v9/ARCHITECTURE.md, HTTP API): the public figures behind the
 * statistics pages, from the daily rollups. What they hold lives behind `StatsApi`, which the composition root implements
 * and caches. Both answers are public and carry a `Cache-Control`.
 */
import { Elysia, t } from 'elysia'
import type { Static } from 'typebox'

/** How long the process keeps an answer, and how long a browser or the edge may reuse the figures. */
export const STATS_MAX_AGE_SECONDS = 60
/** Beyond the max age an answer may be served while a fresh one is fetched. */
const STATS_STALE_WHILE_REVALIDATE_SECONDS = 300
export const STATS_CACHE_CONTROL = `public, max-age=${STATS_MAX_AGE_SECONDS}, stale-while-revalidate=${STATS_STALE_WHILE_REVALIDATE_SECONDS}`
/** The series change once an hour, so a browser or the edge may keep one for that long. */
const STATS_HISTORY_MAX_AGE_SECONDS = 3600
export const STATS_HISTORY_CACHE_CONTROL = `public, max-age=${STATS_HISTORY_MAX_AGE_SECONDS}, stale-while-revalidate=${STATS_STALE_WHILE_REVALIDATE_SECONDS}`

/** The contract's version: a field added keeps it, a field changed or removed raises it. */
export const STATS_VERSION = 1

const Span = t.Object({
  from: t.String(),
  to: t.String(),
  rounds: t.Number(),
  votes: t.Number(),
  roomsCreated: t.Number(),
  /** Devices of the days with no earlier visit: the day rollup's `estimators_new`. */
  estimatorsNew: t.Number(),
})

const Change = t.Union([t.Number(), t.Null()])

/** Two spans of days and the relative change between them; null where the earlier one has none. */
const comparison = {
  current: Span,
  previous: Span,
  change: t.Object({
    rounds: Change,
    votes: Change,
    roomsCreated: Change,
    estimatorsNew: Change,
  }),
}

const StatsBody = t.Object({
  version: t.Literal(STATS_VERSION),
  /** ISO 8601: when the figures were read from the rollups (the rollups themselves are rolled hourly). */
  computedAt: t.String(),
  totals: t.Object({
    rounds: t.Number(),
    votes: t.Number(),
    roomsCreated: t.Number(),
    consensusRounds: t.Number(),
    /** Everybody at the table in a revealed round: `votes` plus the spectators, as v1 counted its estimations. */
    estimates: t.Number(),
    /**
     * All-time users: v1's count of its devices plus the new devices since the import (`estimators_new`). A device counts
     * twice when it comes back after 13 months, or when it opened v1 without voting (`fpp_users` counts every device that
     * opened the app). Absent until an import has stored v1's count.
     */
    users: t.Optional(t.Number()),
  }),
  /** `totals.consensusRounds` over the rounds two or more voted in, custom decks left out; null before the first. */
  consensusRate: Change,
  /**
   * How closely teams agree, over all history: the rounds two or more voted in, custom decks left out. `byVoters` by the
   * votes in the round, `bySpread` by the deck positions between the lowest and the highest card.
   */
  agreement: t.Object({
    byVoters: t.Array(t.Object({ voters: t.String(), rounds: t.Number(), agreed: t.Number() })),
    bySpread: t.Array(t.Object({ apart: t.String(), rounds: t.Number() })),
  }),
  /** The last seven complete days (UTC, today left out) against the seven before. */
  last7: t.Object(comparison),
  /** The last 52 weeks, oldest first, the current one last; `week` is the Monday (UTC). */
  weeks: t.Array(t.Object({ week: t.String(), rounds: t.Number(), consensus: t.Number() })),
  /** Votes per card of the built-in decks, per deck most played first. */
  cards: t.Array(t.Object({ deck: t.String(), label: t.String(), votes: t.Number() })),
  /** Rounds per weekday (1 Monday to 7 Sunday) and UTC hour over the last 52 weeks: always 168 cells. */
  heatmap: t.Array(t.Object({ weekday: t.Integer(), hour: t.Integer(), rounds: t.Number() })),
  /** Rooms with a live runtime on the process that answered, as of `computedAt`. */
  tablesOpen: t.Integer(),
  /**
   * Rooms created per UTC day over the last eight weeks, oldest first, today included, and those of them with a round two
   * or more voted in within seven days; the last seven days are still filling. A day not rolled is not listed.
   */
  activationByDay: t.Array(
    t.Object({ day: t.String(), created: t.Integer(), activated: t.Integer() }),
  ),
  /** The peak of open tables per UTC day over the last 30 days, oldest first; a day nothing sampled is not listed. */
  tablesOpenByDay: t.Array(t.Object({ day: t.String(), peak: t.Integer() })),
  weekOverWeek: t.Object({ workingDays: t.Integer(), ...comparison }),
})

export type StatsBody = Static<typeof StatsBody>

const Series = t.Array(t.Number())

const StatsHistoryBody = t.Object({
  version: t.Literal(STATS_VERSION),
  /** ISO 8601: when the series was read from the rollups. */
  computedAt: t.String(),
  /** Columnar: entry i of each array is the UTC day `from` plus i days, through the last rolled day. */
  days: t.Object({
    from: t.String(),
    rounds: Series,
    votes: Series,
    estimatorsNew: Series,
    roomsCreated: Series,
    estimatorsReturned: Series,
    roomsReturned: Series,
    estimatorsReturning30d: Series,
    roomsReturning30d: Series,
  }),
  /** Entry i is the week that starts on `from` plus 7 i days, its latest day's count (the current week's up to the last rolled day). */
  weeks: t.Object({ from: t.String(), estimatorsWtd: Series, estimatorsWtdReturning: Series }),
  /**
   * Entry i is the month `from` plus i months (`YYYY-MM`); `size` is the month's new estimators. A cohort is the month
   * of a device's first visit and `active` its latest day's count in each month; null where the job counts none: outside
   * the cohort's own month and the twelve after it.
   */
  months: t.Object({
    from: t.String(),
    size: Series,
    cohorts: t.Array(
      t.Object({ cohort: t.String(), active: t.Array(t.Union([t.Number(), t.Null()])) }),
    ),
  }),
})

export type StatsHistoryBody = Static<typeof StatsHistoryBody>

const Entries = t.Array(t.Object({ name: t.String(), value: t.Number() }))

const TrafficBody = t.Object({
  version: t.Literal(STATS_VERSION),
  /** ISO 8601: when the figures were read. */
  computedAt: t.String(),
  /** Columnar: entry i is the UTC day `from` plus i days; `from` is null before the first figure. */
  days: t.Object({ from: t.Union([t.String(), t.Null()]), pageViews: Series, visits: Series }),
  /** The day the counter changed, which both counted; null until Umami holds a day from it. */
  switchedOn: t.Union([t.String(), t.Null()]),
  countries: Entries,
  devices: Entries,
  sources: Entries,
  pages: Entries,
})

export type TrafficBody = Static<typeof TrafficBody>

const TrafficQuery = t.Object({
  days: t.Optional(t.Union([t.Literal('30'), t.Literal('90'), t.Literal('365'), t.Literal('all')])),
})

export type TrafficDays = NonNullable<Static<typeof TrafficQuery>['days']>

/** An answer of the statistics: its body, or `unavailable` while Postgres is away and no answer has been kept. */
export type Answer<T> =
  | { readonly ok: true; readonly body: T }
  | { readonly ok: false; readonly error: 'unavailable' }

export type StatsApi = {
  readonly read: () => Promise<Answer<StatsBody>>
  readonly history: () => Promise<Answer<StatsHistoryBody>>
  readonly traffic: (days: TrafficDays) => Promise<Answer<TrafficBody>>
}

const Unavailable = t.Object({ error: t.Literal('unavailable') })

export function statsRoutes(api: StatsApi) {
  return new Elysia()
    .get('/stats', { response: { 200: StatsBody, 503: Unavailable } }, async ({ set, status }) => {
      const result = await api.read()
      if (result.ok) {
        set.headers['cache-control'] = STATS_CACHE_CONTROL
        return status(200, result.body)
      }
      set.headers['cache-control'] = 'no-store'
      return status(503, { error: result.error })
    })
    .get(
      '/stats/history',
      { response: { 200: StatsHistoryBody, 503: Unavailable } },
      async ({ set, status }) => {
        const result = await api.history()
        if (result.ok) {
          set.headers['cache-control'] = STATS_HISTORY_CACHE_CONTROL
          return status(200, result.body)
        }
        set.headers['cache-control'] = 'no-store'
        return status(503, { error: result.error })
      },
    )
    .get(
      '/stats/traffic',
      { query: TrafficQuery, response: { 200: TrafficBody, 503: Unavailable } },
      async ({ query, set, status }) => {
        const result = await api.traffic(query.days ?? '365')
        if (result.ok) {
          set.headers['cache-control'] = STATS_HISTORY_CACHE_CONTROL
          return status(200, result.body)
        }
        set.headers['cache-control'] = 'no-store'
        return status(503, { error: result.error })
      },
    )
}
