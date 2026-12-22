/**
 * What the islands draw, read from the answer and nothing else: every number here is one the answer holds, or a share of
 * two it holds.
 */
import { createFormat, type Format } from 'basalt-ui'
import { DECKS, SPECIAL_CARDS, type BuiltInDeckId } from '@fpp/room-core/types'
import type { Stats, StatsHistory, Traffic } from './contract.ts'

const formats = new Map<string, Format>()

/** The formatter of a language (a BCP 47 tag), in UTC, built once. */
export function formatFor(locale: string): Format {
  const made = formats.get(locale) ?? createFormat({ locale, timeZone: 'UTC' })
  formats.set(locale, made)
  return made
}

export const format = formatFor('en')

/** `text` with each `{name}` replaced by its value. */
export function fill(text: string, values: Readonly<Record<string, string>>): string {
  return text.replaceAll(/\{(\w+)\}/g, (mark, name: string) => values[name] ?? mark)
}

/** `3 Dec 2026, 02:40 UTC` in the locale's order: the time the shown figures were read. */
export function readAt(computedAt: string, f: Format = format): string {
  // Date and a 24-hour clock joined here: the connector and the day period of a combined format differ between the
  // ICU of the build and the browser's, and a hydrated island must print what the build printed.
  const at = new Date(computedAt)
  return `${f.date(at)}, ${f.time(at, { hourCycle: 'h23' })} UTC`
}

export function percent(fraction: number, f: Format = format): string {
  return f.percent(fraction, { maximumFractionDigits: 0 })
}

/** The four figures the page opens with, in order. */
export const topFigures = ['votes', 'rounds', 'estimatorsNew', 'roomsCreated'] as const
export type TopFigure = (typeof topFigures)[number]

const DAY_MS = 86_400_000

type CalendarDay = `${number}-${number}-${number}`
export const calendarDay = (day: string) => day as CalendarDay

/**
 * The change of a figure against the seven days before, as a signed percent: absent only when the value before is 0 or
 * missing (a share of nothing), or this one is missing.
 */
export function weekChange(
  current: number | undefined,
  previous: number | undefined,
  f: Format = format,
): string | undefined {
  if (current === undefined || previous === undefined || previous <= 0) return undefined
  return f.percent((current - previous) / previous, { signed: true, maximumFractionDigits: 0 })
}

/** The most tables open at once on the days of the answer, now included, or undefined where it samples no day. */
export function highestPeak({
  tablesOpen,
  tablesOpenByDay,
}: Pick<Stats, 'tablesOpen' | 'tablesOpenByDay'>): number | undefined {
  if (tablesOpenByDay.length === 0) return undefined
  return Math.max(tablesOpen, ...tablesOpenByDay.map((one) => one.peak))
}

/** How many deck positions the lowest and the highest card of a round are apart. */
export const distances = ['0', '1', '2', 'more'] as const
export type Distance = (typeof distances)[number]
export type DistanceShare = { apart: Distance; rounds: number; share: number }

/** The four distances with their share of the rounds; empty before the first round. */
export function distanceShares(agreement: Stats['agreement']): DistanceShare[] {
  const rounds = new Map(agreement?.bySpread.map((entry) => [entry.apart, entry.rounds]))
  const total = [...rounds.values()].reduce((sum, value) => sum + value, 0)
  if (total === 0) return []
  return distances.map((apart) => {
    const value = rounds.get(apart) ?? 0
    return { apart, rounds: value, share: value / total }
  })
}

/** The share of rounds that end on one card or on two neighbours, or null before the first round. */
export function withinOneCard(shares: readonly DistanceShare[]): number | null {
  if (shares.length === 0) return null
  return shares
    .filter(({ apart }) => apart === '0' || apart === '1')
    .reduce((sum, { share }) => sum + share, 0)
}

export type TableShare = { voters: string; rounds: number; share: number }

/** The share of rounds in which every voter played the same card, by voters; a size nobody played is left out. */
export function tableShares(agreement: Stats['agreement']): TableShare[] {
  return (agreement?.byVoters ?? [])
    .filter(({ rounds }) => rounds > 0)
    .map(({ voters, rounds, agreed }) => ({ voters, rounds, share: agreed / rounds }))
}

/** A card with its votes and their share of the deck's. */
export type CardVotes = { label: string; votes: number; share: number }
export type DeckVotes = { deck: string; cards: CardVotes[] }

/**
 * One group per built-in deck that has votes, in the room's order of decks. It lists every card of the deck in the deck's
 * own order, with 0 votes where the answer has none, and a special card only when the answer has it.
 */
export function votesByDeck(cards: Stats['cards']): DeckVotes[] {
  return (Object.keys(DECKS) as BuiltInDeckId[]).flatMap((deck) => {
    const votes = new Map(
      cards.filter((card) => card.deck === deck).map((card) => [card.label, card.votes]),
    )
    const total = [...votes.values()].reduce((sum, value) => sum + value, 0)
    if (total === 0) return []
    const estimates = DECKS[deck].cards.map((card) => card.label)
    const order = [...estimates, ...SPECIAL_CARDS.map((card) => card.label)]
    return [
      {
        deck,
        cards: [...new Set([...estimates, ...votes.keys()])]
          .toSorted((a, b) => order.indexOf(a) - order.indexOf(b))
          .map((label) => {
            const value = votes.get(label) ?? 0
            return { label, votes: value, share: value / total }
          }),
      },
    ]
  })
}

/** The metrics the history chart switches between, the default first. */
export const historyMetrics = ['votes', 'rounds', 'estimatorsNew', 'roomsCreated'] as const
export type HistoryMetric = (typeof historyMetrics)[number]

export const historyRanges = ['3m', '12m', 'all'] as const
export type HistoryRange = (typeof historyRanges)[number]

/** One bar of the history chart: a day, or under `all` a week. */
export type HistoryRow = {
  /** Midnight UTC of the day, or of the week's Monday; of the first day in a first week cut short. */
  date: Date
  /** The day's figure on a working day (Monday to Friday, UTC), null on a weekend; the week's, null while it is not whole. */
  bar: number | null
  /** The mean of the last 30 working days, or of the last six whole weeks; null before there are as many. */
  average: number | null
  /** The sum of every day since the first row's, weekends included. */
  accumulated: number
}

const AVERAGE_DAYS = 30
const AVERAGE_WEEKS = 6
const RANGE_DAYS = { '3m': 91, '12m': 365 } as const

/** The mean of the last `size` values pushed, null before there are as many. */
function trailingMean(size: number) {
  const held: number[] = []
  return (value: number): number | null => {
    held.push(value)
    if (held.length > size) held.shift()
    return held.length < size ? null : held.reduce((sum, one) => sum + one, 0) / size
  }
}

/**
 * The rows of one metric. Under a range of months a bar is a working day, so a quiet weekend does not pull the average
 * down, and the average reads the days before the range too. Under `all` a bar is a week: a thousand days are no bars.
 */
export function historyRows(
  days: StatsHistory['days'],
  metric: HistoryMetric,
  range: HistoryRange,
): HistoryRow[] {
  return range === 'all'
    ? weekRows(days, metric)
    : dayRows(days, metric).slice(-RANGE_DAYS[range]).map(summed())
}

/** The days a range shows, each with its own figure: what a month of it adds up to, whatever a bar stands for. */
export function rangeDays(days: StatsHistory['days'], metric: HistoryMetric, range: HistoryRange) {
  const values = days[metric]
  return lastDays(days.from, values, range === 'all' ? values.length : RANGE_DAYS[range])
}

/** Replaces each row's own sum by the running total from the first row it is given. */
function summed() {
  let accumulated = 0
  return (row: HistoryRow): HistoryRow => {
    accumulated += row.accumulated
    return { ...row, accumulated }
  }
}

/** A row per day, its `accumulated` still the day's own figure. */
function dayRows(days: StatsHistory['days'], metric: HistoryMetric): HistoryRow[] {
  const first = Date.parse(days.from)
  const mean = trailingMean(AVERAGE_DAYS)
  return days[metric].map((value, index) => {
    const date = new Date(first + index * DAY_MS)
    const weekend = date.getUTCDay() === 0 || date.getUTCDay() === 6
    return {
      date,
      bar: weekend ? null : value,
      average: weekend ? null : mean(value),
      accumulated: value,
    }
  })
}

function weekRows(days: StatsHistory['days'], metric: HistoryMetric): HistoryRow[] {
  const first = Date.parse(days.from)
  // Days between the Monday of the first week and the first day.
  const lead = (new Date(first).getUTCDay() + 6) % 7
  const weeks: { sum: number; days: number }[] = []
  for (const [index, value] of days[metric].entries()) {
    const week = (weeks[Math.floor((index + lead) / 7)] ??= { sum: 0, days: 0 })
    week.sum += value
    week.days += 1
  }
  const mean = trailingMean(AVERAGE_WEEKS)
  return weeks
    .map((week, index) => {
      const whole = week.days === 7
      return {
        // The first week starts no earlier than the history does.
        date: new Date(first + Math.max(0, index * 7 - lead) * DAY_MS),
        bar: whole ? week.sum : null,
        average: whole ? mean(week.sum) : null,
        accumulated: week.sum,
      }
    })
    .map(summed())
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

/** Months after the one a person first voted in. */
export const LOYALTY_MONTHS = 12
/** A point stands for the first votes of at least this many months: the end of a young year is one month's luck. */
const LOYALTY_COHORTS = 3

/** One month after the first vote: per year, the share of its people who voted in that month, null where none can be told. */
export type LoyaltyRow = { later: number; shares: Readonly<Record<string, number | null>> }
export type Loyalty = { years: string[]; rows: LoyaltyRow[] }

const monthIndex = (month: string) => {
  const [year, number] = month.split('-').map(Number)
  return (year ?? 0) * 12 + (number ?? 1) - 1
}

/**
 * Whether the people of a year keep voting: over the months a year's people first voted in, those who voted again M
 * months later against all of them, for M from 1 to 12, of the last three years. A month counts towards M only where the
 * answer holds the whole month M later: the running one would read as people lost.
 */
export function loyalty({ days, months }: StatsHistory): Loyalty {
  const first = monthIndex(months.from)
  const nextDay = new Date(Date.parse(days.from) + days.votes.length * DAY_MS)
  const wholeMonths = nextDay.getUTCFullYear() * 12 + nextDay.getUTCMonth() - first
  const years = new Map<string, { active: number; size: number; cohorts: number }[]>()
  for (const { cohort, active } of months.cohorts) {
    const own = monthIndex(cohort) - first
    const size = months.size[own] ?? 0
    if (size === 0) continue
    for (let later = 1; later <= LOYALTY_MONTHS && own + later < wholeMonths; later += 1) {
      const count = active[own + later]
      if (count === null || count === undefined) continue
      const year = cohort.slice(0, 4)
      const sums = years.get(year) ?? []
      years.set(year, sums)
      const sum = (sums[later] ??= { active: 0, size: 0, cohorts: 0 })
      sum.active += count
      sum.size += size
      sum.cohorts += 1
    }
  }
  const shown = [...years]
    .filter(([, sums]) => sums.some((sum) => sum.cohorts >= LOYALTY_COHORTS))
    .map(([year]) => year)
    .toSorted()
    .slice(-3)
  if (shown.length === 0) return { years: [], rows: [] }
  return {
    years: shown,
    rows: Array.from({ length: LOYALTY_MONTHS }, (_, index) => ({
      later: index + 1,
      shares: Object.fromEntries(
        shown.map((year) => {
          const sum = years.get(year)?.[index + 1]
          return [year, sum && sum.cohorts >= LOYALTY_COHORTS ? sum.active / sum.size : null]
        }),
      ),
    })),
  }
}

/** One day of the traffic chart: the means of the seven days ending on it, null before there are seven. */
export type TrafficRow = { date: Date; pageViews: number | null; visits: number | null }

/**
 * The days of the answer as seven-day means, which take the weekends out. The mean starts anew after the day the counter
 * changed: the two count differently, and a mean over both would hide the step.
 */
export function trafficRows({ days, switchedOn }: Traffic): TrafficRow[] {
  if (days.from === null) return []
  const first = Date.parse(days.from)
  const restart = switchedOn === null ? -1 : (Date.parse(switchedOn) - first) / DAY_MS + 1
  let views = trailingMean(7)
  let visits = trailingMean(7)
  return days.visits.map((value, index) => {
    if (index === restart) {
      views = trailingMean(7)
      visits = trailingMean(7)
    }
    return {
      date: new Date(first + index * DAY_MS),
      pageViews: views(days.pageViews[index] ?? 0),
      visits: visits(value),
    }
  })
}

const sumOf = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0)

export const trafficTotals = ({ days }: Traffic) => ({
  pageViews: sumOf(days.pageViews),
  visits: sumOf(days.visits),
})

/** An entry of a ranked list with its share of all of the list. */
export type RankedShare = { name: string; value: number; share: number }

/** The first `most` entries with their share of the whole list; what names no one country or source is left out by `named`. */
export function rankedShares(
  entries: Traffic['countries'],
  most: number,
  named: (name: string) => boolean = () => true,
): RankedShare[] {
  const total = sumOf(entries.map(({ value }) => value))
  if (total === 0) return []
  return entries
    .filter(({ name }) => named(name))
    .slice(0, most)
    .map(({ name, value }) => ({ name, value, share: value / total }))
}

/** The hour with the most rounds, or undefined before the first round. */
export function busiestHour(cells: Stats['heatmap']): Stats['heatmap'][number] | undefined {
  return cells.reduce<Stats['heatmap'][number] | undefined>(
    (best, cell) => (cell.rounds > (best?.rounds ?? 0) ? cell : best),
    undefined,
  )
}

/**
 * A long daily series as one sentence for a screen reader: a value per month, `Jan 2026: 1,204; Feb 2026: …`, the sum of
 * the month's days, or for a level its last one.
 */
export function byMonth(
  points: readonly { date: Date; value: number }[],
  kind: 'sum' | 'last',
  f: Format,
): string {
  const months = new Map<string, number>()
  for (const { date, value } of points) {
    const month = f.date(date, 'month', { month: 'short' })
    months.set(month, kind === 'sum' ? (months.get(month) ?? 0) + value : value)
  }
  return [...months].map(([month, value]) => `${month}: ${f.number(value)}`).join('; ')
}

/** The values of one series of the history from its last `length` days on, for {@link byMonth}. */
export function lastDays(from: string, values: readonly number[], length: number) {
  const first = Date.parse(from)
  const start = Math.max(0, values.length - length)
  return values
    .slice(start)
    .map((value, index) => ({ date: new Date(first + (start + index) * DAY_MS), value }))
}
