/**
 * The JSON answers of the HTTP routes another module reads (docs/v9/ARCHITECTURE.md, HTTP API), as types only.
 * `apps/api/test/answers.test.ts` holds each equal to its route's TypeBox schema, so a field changes in both or
 * `tsc` fails. They are mutable because the schemas' static types are: a reader that only reads says so itself.
 */
import type { Settings } from '../protocol/types.ts'

/** An answer before a reader has checked it: the field names of `T`, every value still unknown. */
export type Unread<T> = Partial<Record<T extends unknown ? keyof T : never, unknown>>

/** 201 of `POST /api/rooms`. */
export type RoomCreatedBody = {
  slug: string
  number: string
  name: string | null
  createdAt: string
}

/** 200 of `GET /api/rooms/:slug`. */
export type RoomLookupBody =
  | { state: 'free' }
  | {
      state: 'held' | 'released'
      access: 'open' | 'locked'
      createdAt: string
      /** The room's primary address, when the one asked for is another of its addresses. */
      primary?: string
      /** An open room only, like `settings` and `seats`. */
      name?: string
      settings?: Settings
      seats?: { players: number; spectators: number }
    }

/** The figures of one week's working days, `from` through `to`. */
export type StatsSpan = {
  from: string
  to: string
  rounds: number
  votes: number
  roomsCreated: number
  /** Devices of the days with no earlier visit. */
  estimatorsNew: number
}

/** Two spans of days and the relative change between them. */
export type StatsComparison = {
  current: StatsSpan
  previous: StatsSpan
  change: {
    rounds: number | null
    votes: number | null
    roomsCreated: number | null
    estimatorsNew: number | null
  }
}

/** 200 of `GET /api/stats`, version 1. */
export type StatsBody = {
  version: 1
  /** ISO 8601: when the figures were read from the rollups. */
  computedAt: string
  totals: {
    rounds: number
    votes: number
    roomsCreated: number
    consensusRounds: number
    /** `votes` plus the spectators of the revealed rounds: everybody at the table, as v1 counted. */
    estimates: number
    /** All-time users, v1's count and the new devices since; absent where no v1 import has run. */
    users?: number
  }
  /** `totals.consensusRounds` over the rounds two or more voted in; null before the first. */
  consensusRate: number | null
  /** Rounds two or more voted in, custom decks left out: by votes in the round, and by deck positions apart. */
  agreement: {
    byVoters: { voters: string; rounds: number; agreed: number }[]
    bySpread: { apart: string; rounds: number }[]
  }
  /** The last seven complete days against the seven before. */
  last7: StatsComparison
  /** The last 52 weeks, oldest first; `week` is the Monday (UTC). */
  weeks: { week: string; rounds: number; consensus: number }[]
  /** Votes per card of the built-in decks, per deck most played first. */
  cards: { deck: string; label: string; votes: number }[]
  /** Rounds per weekday (1 Monday to 7 Sunday) and UTC hour: always 168 cells. */
  heatmap: { weekday: number; hour: number; rounds: number }[]
  tablesOpen: number
  /** Rooms created per UTC day over the last eight weeks, oldest first, and those of them activated (`rooms_activated`). */
  activationByDay: { day: string; created: number; activated: number }[]
  /** The peak of open tables per UTC day over the last 30 days, oldest first. */
  tablesOpenByDay: { day: string; peak: number }[]
  weekOverWeek: {
    workingDays: number
    current: StatsSpan
    previous: StatsSpan
    change: StatsComparison['change']
  }
}

/** 200 of `GET /api/stats/history`, version 1: `days`, `weeks` and `months` each count from their own `from`. */
export type StatsHistoryBody = {
  version: 1
  /** ISO 8601: when the series was read from the rollups. */
  computedAt: string
  /** Columnar: entry i of each array is the UTC day `from` plus i days, through the last rolled day. */
  days: {
    from: string
    rounds: number[]
    votes: number[]
    estimatorsNew: number[]
    roomsCreated: number[]
    estimatorsReturned: number[]
    roomsReturned: number[]
    estimatorsReturning30d: number[]
    roomsReturning30d: number[]
  }
  /** Entry i is the week that starts on `from` (the Monday of the week `days.from` is in) plus 7 i days. */
  weeks: { from: string; estimatorsWtd: number[]; estimatorsWtdReturning: number[] }
  months: {
    /** `YYYY-MM` of `days.from`; entry i is the month `from` plus i months. */
    from: string
    /** The month's new estimators. */
    size: number[]
    /** `active` is null outside the cohort's own month and the twelve after it. */
    cohorts: { cohort: string; active: (number | null)[] }[]
  }
}

/** One topic's line of `GET /api/rooms/:slug/summary`. */
export type SummaryTopic = {
  id: string
  position: number
  title: string | null
  url: string | null
  state: 'queued' | 'active' | 'done' | 'skipped'
  final: { label: string; value: number; decidedBy: 'agreed' | 'settled' } | null
  /** No final value: `leading`, when there is one, is the topic's most played card so far. */
  open: boolean
  /** The most played card of the latest round. */
  leading: { label: string; value: number | null; count: number } | null
  /** Lowest and highest numeric card of the latest round. */
  spread: { lowest: number; highest: number } | null
  rounds: number
  /** The sum of the rounds' voting time, each from its start to its reveal. */
  durationSeconds: number
}

/** 200 of `GET /api/rooms/:slug/summary` as JSON. */
export type SummaryBody = {
  room: { slug: string; name: string }
  topics: SummaryTopic[]
  totals: {
    topics: number
    decided: number
    rounds: number
    durationSeconds: number
    /** The sum of the final values. */
    points: number
  }
}

/** The windows of `GET /api/stats/traffic`, in days. */
export type TrafficDays = '30' | '90' | '365' | 'all'

/** An entry of a ranked list; `other` holds every entry under ten and comes last. */
export type TrafficEntry = { name: string; value: number }

/** 200 of `GET /api/stats/traffic`, version 1: who visits, v1's counter until `switchedOn` and Umami from it. */
export type TrafficBody = {
  version: 1
  /** ISO 8601: when the figures were read. */
  computedAt: string
  /** Columnar: entry i is the UTC day `from` plus i days; `from` is null before the first figure. */
  days: { from: string | null; pageViews: number[]; visits: number[] }
  /** The day the counter changed, which both counted; null until Umami holds a day from it. */
  switchedOn: string | null
  /** Visits by ISO 3166 country code, or `unknown`. */
  countries: TrafficEntry[]
  /** Visits by `desktop`, `mobile`, `tablet`. */
  devices: TrafficEntry[]
  /** Visits by `search`, `ads`, `chat`, `sites`, `direct`. */
  sources: TrafficEntry[]
  /** Page views by page group (`HOME`, `ROOM`, `GUIDE`, …). */
  pages: TrafficEntry[]
}
