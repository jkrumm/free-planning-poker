/**
 * Every metric of `stat_daily`, named in one place (docs/v9/ARCHITECTURE.md, Data model). A row is (day, metric,
 * dimension, value): the day is a UTC date, the dimension is `''` for a metric without one, the value is a double
 * that holds a whole number for a count. Nothing is stored as a rate or an average: a rate is a ratio of two sums,
 * taken when it is read. A metric whose dimension has several values is sparse: a dimension with no count has no row.
 *
 * The day boundary is UTC midnight, the bucket edges are fixed here (an hour is [hh:00, hh+1:00) of `revealed_at`; a
 * card is the label the table showed), and the value encoding is the unit column below. Changing any of them breaks
 * the historical series, so a change is a new metric name.
 *
 * The importer writes the retention metrics for v1's days over all of v1's history, so the 13 months of `visitor_day`
 * that the means below name do not limit those rows; the job's re-roll of the dump's last day replaces that day's.
 */

export type MetricSpec = {
  readonly name: string
  /** What the dimension holds; `null` for a metric without one. */
  readonly dimension: string | null
  readonly unit: string
  /**
   * `job` rows are replaced by the daily rollup; `sampler` rows hold what no table keeps, so the sampler raises them
   * while the day runs and nothing rebuilds them; `importer` names are reserved for v9-importer's legacy rows;
   * `umami` rows are replaced, a day at a time, by the job that reads Umami.
   */
  readonly owner: 'job' | 'sampler' | 'importer' | 'umami'
  readonly means: string
}

export const METRIC = {
  /** Also the marker of a rolled day: the job writes it for every day it computes, a zero included. */
  rounds: 'rounds',
  votes: 'votes',
  spectatorSeats: 'spectator_seats',
  roundsConsensus: 'rounds_consensus',
  roundsByVoters: 'rounds_by_voters',
  roundsBySpread: 'rounds_by_spread',
  roundsByHour: 'rounds_by_hour',
  roomsCreated: 'rooms_created',
  roomsActive: 'rooms_active',
  roomsActivated: 'rooms_activated',
  estimators: 'estimators',
  estimatorsNew: 'estimators_new',
  estimatorsReturned: 'estimators_returned',
  roomsReturned: 'rooms_returned',
  estimatorsReturning30d: 'estimators_returning_30d',
  roomsReturning30d: 'rooms_returning_30d',
  estimatorsWtd: 'estimators_wtd',
  estimatorsWtdReturning: 'estimators_wtd_returning',
  cohortActive: 'cohort_active',
  cardVotes: 'card_votes',
  tablesOpenPeak: 'tables_open_peak',
  pageViews: 'page_views',
  events: 'events',
  v1Users: 'v1_users',
  visits: 'visits',
  visitsByCountry: 'visits_by_country',
  visitsByDevice: 'visits_by_device',
  visitsBySource: 'visits_by_source',
  umamiPageViews: 'umami_page_views',
  umamiVisits: 'umami_visits',
  umamiVisitsByCountry: 'umami_visits_by_country',
  umamiVisitsByDevice: 'umami_visits_by_device',
  umamiVisitsBySource: 'umami_visits_by_source',
} as const

export type MetricName = (typeof METRIC)[keyof typeof METRIC]

const METRICS: readonly MetricSpec[] = [
  {
    name: METRIC.rounds,
    dimension: null,
    unit: 'rounds',
    owner: 'job',
    means: 'rounds revealed on the day (by `round.revealed_at`)',
  },
  {
    name: METRIC.votes,
    dimension: null,
    unit: 'votes',
    owner: 'job',
    means:
      "votes cast in the rounds revealed on the day, special cards included; a round imported from v1 adds its summary's count",
  },
  {
    name: METRIC.spectatorSeats,
    dimension: null,
    unit: 'seats',
    owner: 'job',
    means:
      'spectators seated at the rounds revealed on the day (`round.spectators`), v1 rounds included. `votes` plus this is `totals.estimates`, everybody at the table; no rate or average reads it',
  },
  {
    name: METRIC.roundsConsensus,
    dimension: null,
    unit: 'rounds',
    owner: 'job',
    means: 'rounds revealed on the day in which everyone who voted played the same estimate',
  },
  {
    name: METRIC.roundsByVoters,
    dimension:
      'votes in the round and whether they agreed: `2`, `3-4`, `5-6`, `7-9`, `10+`, then `/agreed` or `/split`',
    unit: 'rounds',
    owner: 'job',
    means:
      'rounds revealed on the day with two or more votes, custom decks left out; the consensus rate is the agreed ones over all of them',
  },
  {
    name: METRIC.roundsBySpread,
    dimension: 'deck positions between the lowest and the highest card: `0`, `1`, `2`, `more`',
    unit: 'rounds',
    owner: 'job',
    means:
      'rounds revealed on the day with two or more votes for a card of a built-in deck (`core/stat-agreement.ts`)',
  },
  {
    name: METRIC.roundsByHour,
    dimension: 'UTC hour of the reveal, two digits: 00 to 23',
    unit: 'rounds',
    owner: 'job',
    means: 'rounds revealed in that hour of the day; the weekday comes from the day itself',
  },
  {
    name: METRIC.roomsCreated,
    dimension: null,
    unit: 'rooms',
    owner: 'job',
    means:
      'rooms created on the day (`room.created_at`): a v1 day holds v1 rooms, and the job counts the same ones when it rolls such a day again',
  },
  {
    name: METRIC.roomsActivated,
    dimension: null,
    unit: 'rooms',
    owner: 'job',
    means:
      'rooms created on the day, v1 and v9 alike, with a round two or more voted in, revealed that day or one of the six after; rolled again for those days, so the last seven are still filling. Over `rooms_created` it is the share of new rooms that reached an estimate',
  },
  {
    name: METRIC.roomsActive,
    dimension: null,
    unit: 'rooms',
    owner: 'job',
    means: 'distinct rooms with a round revealed on the day',
  },
  {
    name: METRIC.estimators,
    dimension: null,
    unit: 'devices',
    owner: 'job',
    means: 'distinct devices that voted on the day (`visitor_day`)',
  },
  {
    name: METRIC.estimatorsNew,
    dimension: null,
    unit: 'devices',
    owner: 'job',
    means:
      'devices of the day with no earlier `visitor_day` row; `visitor_day` keeps 13 months, so a device back after that counts as new',
  },
  {
    name: METRIC.estimatorsReturned,
    dimension: null,
    unit: 'devices',
    owner: 'job',
    means:
      'devices of the day with exactly one earlier distinct `visitor_day` day: their second day. Summed over time it counts every returning device once. `visitor_day` keeps 13 months, so a device back after that has no earlier day and counts as new, then as returned on its next day',
  },
  {
    name: METRIC.roomsReturned,
    dimension: null,
    unit: 'rooms',
    owner: 'job',
    means:
      'rooms whose second distinct UTC day with a revealed round is the day (`fpp.round`, imported v1 rounds included): summed over time, every returning room once. `round` is never pruned, so there is no memory limit',
  },
  {
    name: METRIC.estimatorsReturning30d,
    dimension: null,
    unit: 'devices',
    owner: 'job',
    means:
      'a level, not a delta: devices with two or more distinct `visitor_day` days up to the day whose latest is in the 30 days ending on it. A device back after 13 months counts from its second day in the memory, not its first ever',
  },
  {
    name: METRIC.roomsReturning30d,
    dimension: null,
    unit: 'rooms',
    owner: 'job',
    means:
      'a level, not a delta: rooms with a revealed round on two or more distinct UTC days up to the day, the latest in the 30 days ending on it (`fpp.round`, imported v1 rounds included)',
  },
  {
    name: METRIC.estimatorsWtd,
    dimension: null,
    unit: 'devices',
    owner: 'job',
    means:
      "distinct devices from the ISO week's Monday to the day, inclusive. A reader takes the latest day of each week. A device is known by 13 months of `visitor_day`",
  },
  {
    name: METRIC.estimatorsWtdReturning,
    dimension: null,
    unit: 'devices',
    owner: 'job',
    means:
      'of `estimators_wtd`, the devices with a `visitor_day` row before that Monday; a device back after more than 13 months has none and counts as new. A reader takes the latest day of each week',
  },
  {
    name: METRIC.cohortActive,
    dimension: "cohort month, `YYYY-MM`: the month of a device's earliest `visitor_day` row",
    unit: 'devices',
    owner: 'job',
    means:
      "devices of that cohort with a row from the first of the day's month to the day. Only the cohorts of the 12 months before the day's month and of that month are written; a device back after more than 13 months belongs to the cohort of its return. A reader takes the latest day of each month. The importer's rows for v1's days are written on month ends and the dump's last day only, for every cohort since v1's start",
  },
  {
    name: METRIC.cardVotes,
    dimension:
      '<deck id>/<card label>, the first slash splits; every custom deck is `custom/` with no label',
    unit: 'votes',
    owner: 'job',
    means:
      'votes for a card in rounds revealed on the day, from the stored distribution. A custom deck names its cards freely, so its labels are never published',
  },
  {
    name: METRIC.tablesOpenPeak,
    dimension: null,
    unit: 'rooms',
    owner: 'sampler',
    means:
      'the most rooms one API process ran at once in any sample of the day (`jobs/tables-open.ts`, every five minutes); a day nothing sampled has no row',
  },
  {
    name: METRIC.pageViews,
    dimension: 'route',
    unit: 'views',
    owner: 'importer',
    means:
      "v1's page views per route and day; v9 measures visits in Umami, so only the importer writes it",
  },
  {
    name: METRIC.events,
    dimension: 'event name',
    unit: 'events',
    owner: 'importer',
    means: "v1's events per name and day; only the importer writes it",
  },
  {
    name: METRIC.v1Users,
    dimension: null,
    unit: 'devices',
    owner: 'importer',
    means:
      "a level, not a delta: the rows of v1's `fpp_users` (one per device that opened v1), counted on v1's last imported day; only the count is read",
  },
  {
    name: METRIC.visits,
    dimension: null,
    unit: 'visits',
    owner: 'importer',
    means:
      "v1's visits that started on the day: a device's page views with no 30 minutes between two (`core/traffic.ts`)",
  },
  {
    name: METRIC.visitsByCountry,
    dimension: 'ISO 3166 country code, or `unknown`',
    unit: 'visits',
    owner: 'importer',
    means: "v1's visits of the day by the country v1 stored for the device",
  },
  {
    name: METRIC.visitsByDevice,
    dimension: '`desktop`, `mobile`, `tablet`, `other`',
    unit: 'visits',
    owner: 'importer',
    means: "v1's visits of the day by device class",
  },
  {
    name: METRIC.visitsBySource,
    dimension: '`search`, `ads`, `chat`, `sites`, `direct`',
    unit: 'visits',
    owner: 'importer',
    means: "v1's visits of the day by the source of their first page view",
  },
  {
    name: METRIC.umamiPageViews,
    dimension: "page group, v1's route names and `other`",
    unit: 'views',
    owner: 'umami',
    means: 'page views of the day that carry the tag `v9`, from Umami',
  },
  {
    name: METRIC.umamiVisits,
    dimension: null,
    unit: 'visits',
    owner: 'umami',
    means: 'visits of the day from Umami; also the marker of a day read, a zero included',
  },
  {
    name: METRIC.umamiVisitsByCountry,
    dimension: 'ISO 3166 country code, or `unknown`',
    unit: 'visits',
    owner: 'umami',
    means: "`visits_by_country` of Umami's visits",
  },
  {
    name: METRIC.umamiVisitsByDevice,
    dimension: '`desktop`, `mobile`, `tablet`, `other`',
    unit: 'visits',
    owner: 'umami',
    means: "`visits_by_device` of Umami's visits",
  },
  {
    name: METRIC.umamiVisitsBySource,
    dimension: '`search`, `ads`, `chat`, `sites`, `direct`',
    unit: 'visits',
    owner: 'umami',
    means: "`visits_by_source` of Umami's visits",
  },
]

/** The metrics the rollup job replaces for a day: it never touches a row of another owner. */
export const JOB_METRICS: readonly string[] = METRICS.filter((m) => m.owner === 'job').map(
  (m) => m.name,
)

/** The metrics the Umami job replaces for a day. */
export const UMAMI_METRICS: readonly string[] = METRICS.filter((m) => m.owner === 'umami').map(
  (m) => m.name,
)

/** An activated room (`rooms_activated`): the voters one of its rounds needs, and the days it has, creation included. */
export const ACTIVATION_VOTERS = 2
export const ACTIVATION_DAYS = 7

/** A deck whose cards are named by the people in the room, so its labels never leave the database. */
export const CUSTOM_DECK = 'custom'

/** The dimension of a card vote. */
export const cardDimension = (deck: string, label: string): string =>
  `${deck}/${deck === CUSTOM_DECK ? '' : label}`

/** The dimension of an hour of the day. */
export const hourDimension = (hour: number): string => String(hour).padStart(2, '0')
