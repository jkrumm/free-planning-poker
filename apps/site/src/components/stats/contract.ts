/**
 * The answer of `GET /api/stats`, version 1 (docs/v9/ARCHITECTURE.md, HTTP API), as the statistics page reads it: at
 * build time for its snapshot and in the browser for the live figures. A field the API adds is dropped; an answer that
 * misses one, or is of another version, is no answer. A field added since version 1 began may be missing, as a snapshot
 * or an API from before it has none.
 */
export type StatsSpan = {
  rounds: number
  votes: number
  roomsCreated: number
  /** Added after version 1 began: absent from an answer, or a snapshot, that predates it. */
  estimatorsNew?: number
}

export type Stats = {
  version: 1
  computedAt: string
  totals: StatsSpan & { consensusRounds: number }
  consensusRate: number | null
  weeks: { week: string; rounds: number; consensus: number }[]
  cards: { deck: string; label: string; votes: number }[]
  heatmap: { weekday: number; hour: number; rounds: number }[]
  tablesOpen: number
  /** The peak of open tables per day, oldest first; empty from an answer without it. */
  tablesOpenByDay: { day: string; peak: number }[]
  weekOverWeek: {
    workingDays: number
    current: StatsSpan
    previous: StatsSpan
    change: { [key in keyof StatsSpan]: number | null }
  }
}

type Reader<T> = (value: unknown) => T

const invalid = (): never => {
  throw new Error('not a stats answer')
}

const count: Reader<number> = (value) =>
  typeof value === 'number' && Number.isFinite(value) ? value : invalid()
const nullable: Reader<number | null> = (value) => (value === null ? null : count(value))
const text: Reader<string> = (value) => (typeof value === 'string' ? value : invalid())
const day: Reader<string> = (value) =>
  /^\d{4}-\d{2}-\d{2}$/.test(text(value)) ? text(value) : invalid()
const instant: Reader<string> = (value) =>
  Number.isNaN(Date.parse(text(value))) ? invalid() : text(value)

const list =
  <T>(item: Reader<T>): Reader<T[]> =>
  (value) =>
    Array.isArray(value) ? value.map(item) : invalid()

/** A field added to version 1 after it began: undefined where the answer has none. */
const added =
  <T>(read: Reader<T>): Reader<T | undefined> =>
  (value) =>
    value === undefined ? undefined : read(value)

/** A list added to version 1 after it began: empty where the answer has none. */
const since =
  <T>(read: Reader<T[]>): Reader<T[]> =>
  (value) =>
    value === undefined ? [] : read(value)

const object =
  <T>(shape: { [key in keyof T]: Reader<T[key]> }): Reader<T> =>
  (value) => {
    if (typeof value !== 'object' || value === null) return invalid()
    const source = value as Record<string, unknown>
    return Object.fromEntries(
      Object.entries(shape as Record<string, Reader<unknown>>).map(([key, read]) => [
        key,
        read(source[key]),
      ]),
    ) as T
  }

const span = object<StatsSpan>({
  rounds: count,
  votes: count,
  roomsCreated: count,
  estimatorsNew: added(count),
})

const stats = object<Stats>({
  version: (value) => (value === 1 ? value : invalid()),
  computedAt: instant,
  totals: object<Stats['totals']>({
    rounds: count,
    votes: count,
    roomsCreated: count,
    consensusRounds: count,
  }),
  consensusRate: nullable,
  weeks: list(object<Stats['weeks'][number]>({ week: day, rounds: count, consensus: count })),
  cards: list(object<Stats['cards'][number]>({ deck: text, label: text, votes: count })),
  heatmap: list(object<Stats['heatmap'][number]>({ weekday: count, hour: count, rounds: count })),
  tablesOpen: count,
  tablesOpenByDay: since(list(object<Stats['tablesOpenByDay'][number]>({ day, peak: count }))),
  weekOverWeek: object<Stats['weekOverWeek']>({
    workingDays: count,
    current: span,
    previous: span,
    change: object<Stats['weekOverWeek']['change']>({
      rounds: nullable,
      votes: nullable,
      roomsCreated: nullable,
      estimatorsNew: added(nullable),
    }),
  }),
})

/** The daily series of `GET /api/stats/history`, version 1: each array of `days`, `weeks` and `months` counts from its own `from`. */
export type StatsHistory = {
  version: 1
  computedAt: string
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
  weeks: { from: string; estimatorsWtd: number[]; estimatorsWtdReturning: number[] }
  months: {
    from: string
    size: number[]
    cohorts: { cohort: string; active: (number | null)[] }[]
  }
}

const series = list(count)

const history = object<StatsHistory>({
  version: (value) => (value === 1 ? value : invalid()),
  computedAt: instant,
  days: object<StatsHistory['days']>({
    from: day,
    rounds: series,
    votes: series,
    estimatorsNew: series,
    roomsCreated: series,
    estimatorsReturned: series,
    roomsReturned: series,
    estimatorsReturning30d: series,
    roomsReturning30d: series,
  }),
  weeks: object<StatsHistory['weeks']>({
    from: day,
    estimatorsWtd: series,
    estimatorsWtdReturning: series,
  }),
  months: object<StatsHistory['months']>({
    from: text,
    size: series,
    cohorts: list(
      object<StatsHistory['months']['cohorts'][number]>({ cohort: text, active: list(nullable) }),
    ),
  }),
})

/** The history as `StatsHistory`, or undefined when it is not one. */
export function parseStatsHistory(value: unknown): StatsHistory | undefined {
  try {
    return history(value)
  } catch {
    return undefined
  }
}

/** The answer as `Stats`, or undefined when it is not one. */
export function parseStats(value: unknown): Stats | undefined {
  try {
    return stats(value)
  } catch {
    return undefined
  }
}
