/**
 * What the islands draw, read from the answer and nothing else: every number here is one the answer holds, or a share of
 * two it holds.
 */
import { createFormat } from 'basalt-ui'
import { DECKS, SPECIAL_CARDS, type BuiltInDeckId } from '@fpp/room-core/types'
import type { Stats, StatsHistory } from './contract.ts'
import { statsStrings as words } from '../../strings.stats.en.ts'

export const format = createFormat({ locale: 'en', timeZone: 'UTC' })

/** `3 Dec 2026, 02:40 UTC` in the locale's order: the time the shown figures were read. */
export function readAt(computedAt: string): string {
  // Date and a 24-hour clock joined here: the connector and the day period of a combined format differ between the
  // ICU of the build and the browser's, and a hydrated island must print what the build printed.
  const at = new Date(computedAt)
  return `${format.date(at)}, ${format.time(at, { hourCycle: 'h23' })} ${words.utc}`
}

export function percent(fraction: number): string {
  return format.percent(fraction, { maximumFractionDigits: 0 })
}

/** The change a card prints, or undefined when the previous week had nothing to compare with. */
export function change(fraction: number | null): string | undefined {
  return fraction === null
    ? undefined
    : format.percent(fraction, { signed: true, maximumFractionDigits: 0 })
}

/** The cards of the dashboard's top row, in order: the three counted for this week, then the most tables at once this week. */
export const topFigures = ['votes', 'estimatorsNew', 'rounds', 'tablesOpen'] as const

const DAY_MS = 86_400_000

/**
 * The change of a figure against last week's same working days, printed from the first working day on: absent only when
 * last week's value is 0 or missing (a share of nothing), or this week's is missing.
 */
export function weekChange(
  current: number | undefined,
  previous: number | undefined,
): string | undefined {
  if (current === undefined || previous === undefined || previous <= 0) return undefined
  return change((current - previous) / previous)
}

const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10)

/**
 * The most tables at once, this week and last week's same working days: the highest daily peak of the working days of the
 * answer's week so far (the five from Saturday on, as the week-over-week figures count), and for this week the tables
 * open now while it is a working day. Last week's is undefined without a sampled day among its days.
 */
export function tablesPeaks(
  days: Stats['tablesOpenByDay'],
  computedAt: string,
  workingDays: number,
  tablesOpen: number,
): { current: number; previous: number | undefined } {
  const today = Math.floor(Date.parse(computedAt) / DAY_MS) * DAY_MS
  const weekday = new Date(today).getUTCDay() || 7
  const monday = today - (weekday - 1) * DAY_MS
  const span = (from: number) =>
    new Set(Array.from({ length: workingDays }, (_, index) => isoDay(from + index * DAY_MS)))
  const highest = (wanted: Set<string>) => {
    const peaks = days.filter((one) => wanted.has(one.day)).map((one) => one.peak)
    return peaks.length === 0 ? undefined : Math.max(...peaks)
  }
  const now = weekday <= 5 ? [tablesOpen] : []
  const previous = highest(span(monday - 7 * DAY_MS))
  return { current: Math.max(...now, highest(span(monday)) ?? 0), previous }
}

export function peaksByDay(days: Stats['tablesOpenByDay']) {
  return days.map(({ day, peak }) => ({
    value: peak,
    label: format.date(day as `${number}-${number}-${number}`),
  }))
}

export type CardVotes = { label: string; votes: number }
export type DeckVotes = { deck: string; text: string; cards: CardVotes[] }

/**
 * One group per built-in deck that has votes, in the room's order of decks. It lists every card of the deck in the deck's
 * own order, with 0 votes where the answer has none, and a special card only when the answer has it.
 */
export function votesByDeck(cards: Stats['cards']): DeckVotes[] {
  return (Object.keys(DECKS) as BuiltInDeckId[]).flatMap((deck) => {
    const votes = new Map(
      cards.filter((card) => card.deck === deck).map((card) => [card.label, card.votes]),
    )
    if (votes.size === 0) return []
    const estimates = DECKS[deck].cards.map((card) => card.label)
    const order = [...estimates, ...SPECIAL_CARDS.map((card) => card.label)]
    return [
      {
        deck,
        text: words.decks[deck] ?? deck,
        cards: [...new Set([...estimates, ...votes.keys()])]
          .toSorted((a, b) => order.indexOf(a) - order.indexOf(b))
          .map((label) => ({ label, votes: votes.get(label) ?? 0 })),
      },
    ]
  })
}

/** The metrics the history chart switches between, the default first. */
export const historyMetrics = ['votes', 'rounds', 'estimatorsNew', 'roomsCreated'] as const
export type HistoryMetric = (typeof historyMetrics)[number]

/** One day of the history chart. */
export type HistoryRow = {
  /** Midnight UTC of the day. */
  date: Date
  /** The day's figure on a working day (Monday to Friday, UTC), null on a weekend: a weekend has no bar. */
  bar: number | null
  /** The mean of the last 30 working days up to this day; null on a weekend and before 30 working days. */
  average: number | null
  /** The sum of every day up to and including this one, weekends too. */
  accumulated: number
}

const AVERAGE_DAYS = 30

/**
 * The rows of one metric, from the series' first day to its last. Bars and the average count working days only, so a
 * quiet weekend does not pull the line down; the accumulated sum counts every day.
 */
export function historyRows(days: StatsHistory['days'], metric: HistoryMetric): HistoryRow[] {
  const first = Date.parse(days.from)
  let accumulated = 0
  const working: number[] = []
  let windowSum = 0
  return days[metric].map((value, index) => {
    const date = new Date(first + index * DAY_MS)
    accumulated += value
    const weekday = date.getUTCDay()
    if (weekday === 0 || weekday === 6) return { date, bar: null, average: null, accumulated }
    working.push(value)
    windowSum += value
    if (working.length > AVERAGE_DAYS) windowSum -= working[working.length - 1 - AVERAGE_DAYS] ?? 0
    return {
      date,
      bar: value,
      average: working.length < AVERAGE_DAYS ? null : windowSum / AVERAGE_DAYS,
      accumulated,
    }
  })
}

/** One day of the retention chart: returning users on the left axis, returning rooms on the right. */
export type RetentionRow = { date: Date; users: number; rooms: number }

/**
 * v1's reoccurring chart. Off, the users and rooms that came back are accumulated from the first day, weekends
 * included; on ("reduce after 30 days of inactivity"), the answer's 30-day counts are drawn as they are.
 */
export function retentionRows(days: StatsHistory['days'], reduced: boolean): RetentionRow[] {
  const first = Date.parse(days.from)
  const users = reduced ? days.estimatorsReturning30d : days.estimatorsReturned
  const rooms = reduced ? days.roomsReturning30d : days.roomsReturned
  let usersSum = 0
  let roomsSum = 0
  return users.map((value, index) => {
    usersSum += value
    roomsSum += rooms[index] ?? 0
    return {
      date: new Date(first + index * DAY_MS),
      users: reduced ? value : usersSum,
      rooms: reduced ? (rooms[index] ?? 0) : roomsSum,
    }
  })
}

/** One week of the returning share: the Monday it starts on, and the share of its users who came back. */
export type ReturningShareRow = { date: Date; share: number | null }

/** The share of each week's users who had played before, week to date; a week with no users is a gap, never a zero. */
export function returningShareRows(weeks: StatsHistory['weeks']): ReturningShareRow[] {
  const first = Date.parse(weeks.from)
  return weeks.estimatorsWtd.map((users, index) => ({
    date: new Date(first + index * 7 * DAY_MS),
    share: users === 0 ? null : (weeks.estimatorsWtdReturning[index] ?? 0) / users,
  }))
}

/** One cell of the cohort grid: the share of a month's new users who voted `later` months after their own. */
export type CohortCell = {
  /** The cohort, `YYYY-MM`: the month the users first voted in. */
  cohort: string
  /** Months after the cohort's own: 0 is the month itself. */
  later: number
  /** `active` over `size`. */
  share: number
  active: number
  size: number
}

/** The rows of the grid and the months after a cohort's own that it shows. */
export const COHORT_ROWS = 24
export const COHORT_LATER = 12

const monthIndex = (month: string) => {
  const [year, number] = month.split('-').map(Number)
  return (year ?? 0) * 12 + (number ?? 1) - 1
}

const monthOf = (index: number) =>
  `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`

/** `YYYY-MM` as a short month and year, `Dec 2026`. */
export function monthLabel(month: string): string {
  const index = monthIndex(month)
  const date = new Date(Date.UTC(Math.floor(index / 12), index % 12, 1))
  return format.date(date, 'month', { month: 'short' })
}

/** The cohort months the grid has a row for: the last 24 months of the answer, oldest first. */
export function cohortMonths(months: StatsHistory['months']): string[] {
  const first = monthIndex(months.from)
  const start = Math.max(0, months.size.length - COHORT_ROWS)
  return Array.from({ length: months.size.length - start }, (_, row) =>
    monthOf(first + start + row),
  )
}

/**
 * The cells of the cohort triangle. A cell is the cohort's active users of month M+k over the cohort's size, for k from
 * 0 to 12. An empty cohort, a cohort the job wrote no row for, a month the answer does not reach and a month the job
 * counts none for are no cell, never a zero.
 */
export function cohortCells(months: StatsHistory['months']): CohortCell[] {
  const rows = cohortMonths(months)
  const first = monthIndex(months.from)
  return rows.flatMap((cohort) => {
    const own = monthIndex(cohort) - first
    const size = months.size[own] ?? 0
    const active = months.cohorts.find((entry) => entry.cohort === cohort)?.active
    if (size === 0 || active === undefined) return []
    return Array.from({ length: COHORT_LATER + 1 }, (_, later) => ({
      later,
      count: active[own + later],
    })).flatMap(({ later, count }) =>
      count === null || count === undefined
        ? []
        : [{ cohort, later, share: count / size, active: count, size }],
    )
  })
}
