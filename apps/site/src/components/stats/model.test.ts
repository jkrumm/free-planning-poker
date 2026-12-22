import { describe, expect, test } from 'bun:test'
import type { StatsHistory, Traffic } from './contract.ts'
import {
  busiestHour,
  byMonth,
  distanceShares,
  fill,
  formatFor,
  highestPeak,
  historyMetrics,
  historyRows,
  lastDays,
  loyalty,
  rangeDays,
  rankedShares,
  retentionRows,
  tableShares,
  topFigures,
  trafficRows,
  trafficTotals,
  votesByDeck,
  weekChange,
  withinOneCard,
} from './model.ts'

describe('statistics model', () => {
  test('the page opens with votes, rounds, new voters and rooms', () => {
    expect(topFigures).toEqual(['votes', 'rounds', 'estimatorsNew', 'roomsCreated'])
  })

  test('the change is a signed percent, absent where the days before held nothing', () => {
    expect(weekChange(5, 4)).toBe('+25%')
    expect(weekChange(0, 4)).toBe('−100%')
    expect(weekChange(3, 3)).toBe('0%')
    expect(weekChange(5, 0)).toBeUndefined()
    expect(weekChange(5, undefined)).toBeUndefined()
    expect(weekChange(undefined, 4)).toBeUndefined()
  })

  test('the most tables at once is never fewer than are open now', () => {
    const tablesOpenByDay = [
      { day: '2026-12-14', peak: 25 },
      { day: '2026-12-15', peak: 40 },
    ]
    expect(highestPeak({ tablesOpen: 7, tablesOpenByDay })).toBe(40)
    expect(highestPeak({ tablesOpen: 55, tablesOpenByDay })).toBe(55)
    expect(highestPeak({ tablesOpen: 2, tablesOpenByDay: [] })).toBeUndefined()
  })

  test('a text takes its values, and an unknown name stays', () => {
    expect(fill('{day}, {from}', { day: 'Monday' })).toBe('Monday, {from}')
  })

  test('the busiest hour is the cell with the most rounds, and none before the first round', () => {
    const cell = (hour: number, rounds: number) => ({ weekday: 1, hour, rounds })
    expect(busiestHour([cell(9, 3), cell(10, 8), cell(11, 5)])).toEqual(cell(10, 8))
    expect(busiestHour([cell(9, 0)])).toBeUndefined()
  })
})

describe('how teams estimate', () => {
  const agreement = {
    bySpread: [
      { apart: 'more', rounds: 10 },
      { apart: '0', rounds: 20 },
      { apart: '1', rounds: 50 },
    ],
    byVoters: [
      { voters: '2', rounds: 10, agreed: 4 },
      { voters: '3-4', rounds: 0, agreed: 0 },
    ],
  }

  test('the four distances stand in order with their share, a missing one at 0', () => {
    expect(distanceShares(agreement)).toEqual([
      { apart: '0', rounds: 20, share: 0.25 },
      { apart: '1', rounds: 50, share: 0.625 },
      { apart: '2', rounds: 0, share: 0 },
      { apart: 'more', rounds: 10, share: 0.125 },
    ])
  })

  test('within one card are the rounds on one card and on two neighbours', () => {
    expect(withinOneCard(distanceShares(agreement))).toBe(0.875)
  })

  test('an answer without rounds, or from before the figures, has no share', () => {
    expect(distanceShares({ bySpread: [], byVoters: [] })).toEqual([])
    expect(distanceShares(undefined)).toEqual([])
    expect(withinOneCard([])).toBeNull()
    expect(tableShares(undefined)).toEqual([])
  })

  test('agreement by table size is a share of its own rounds, and leaves out a size nobody played', () => {
    expect(tableShares(agreement)).toEqual([{ voters: '2', rounds: 10, share: 0.4 }])
  })

  test('a played deck lists every card in its order with its share, 0 where the answer has none', () => {
    const [deck] = votesByDeck([
      { deck: 't-shirt', label: 'XL', votes: 2 },
      { deck: 't-shirt', label: 'S', votes: 6 },
    ])
    expect(deck?.cards).toEqual([
      { label: 'XS', votes: 0, share: 0 },
      { label: 'S', votes: 6, share: 0.75 },
      { label: 'M', votes: 0, share: 0 },
      { label: 'L', votes: 0, share: 0 },
      { label: 'XL', votes: 2, share: 0.25 },
      { label: 'XXL', votes: 0, share: 0 },
    ])
  })

  test("decks and cards follow the room's order, and a deck without votes is left out", () => {
    const decks = votesByDeck([
      { deck: 't-shirt', label: 'M', votes: 3 },
      { deck: 'fibonacci', label: '?', votes: 1 },
      { deck: 'fibonacci', label: '13', votes: 5 },
      { deck: 'fibonacci', label: '2', votes: 2 },
    ])
    expect(decks.map((deck) => deck.deck)).toEqual(['fibonacci', 't-shirt'])
    expect(decks[0]?.cards.map((card) => card.label)).toEqual([
      '1',
      '2',
      '3',
      '5',
      '8',
      '13',
      '21',
      '?',
    ])
  })
})

/** The days of a history from `from`: the figure of day n (counted from 1) is n for votes and 2n for rounds. */
function daysOf(from: string, length: number): StatsHistory['days'] {
  const counted = (scale: number) => Array.from({ length }, (_, index) => (index + 1) * scale)
  const none = counted(0)
  return {
    from,
    rounds: counted(2),
    votes: counted(1),
    estimatorsNew: counted(3),
    roomsCreated: counted(4),
    estimatorsReturned: none,
    roomsReturned: none,
    estimatorsReturning30d: none,
    roomsReturning30d: none,
  }
}

describe('history chart rows', () => {
  // 2026-01-05 is a Monday: 40 days are five weeks and a sixth Monday to Friday, which hold 30 working days.
  const days = daysOf('2026-01-05', 40)
  const rows = historyRows(days, 'votes', '3m')

  test('the running total counts every day, weekends included', () => {
    expect(rows).toHaveLength(40)
    expect(rows.at(-1)?.accumulated).toBe((40 * 41) / 2)
    expect(rows.slice(0, 7).map((row) => row.accumulated)).toEqual([1, 3, 6, 10, 15, 21, 28])
  })

  test('a bar is a working day: Saturday and Sunday have none', () => {
    expect(rows.slice(0, 7).map((row) => row.bar)).toEqual([1, 2, 3, 4, 5, null, null])
  })

  test('the average is over the last 30 working days, and null before there are 30', () => {
    const working = rows.filter((row) => row.bar !== null)
    expect(working.slice(0, 29).map((row) => row.average)).toEqual(Array(29).fill(null))
    expect(working[29]?.average).toBe(working.reduce((sum, row) => sum + (row.bar ?? 0), 0) / 30)
    expect(rows.filter((row) => row.bar === null).every((row) => row.average === null)).toBe(true)
  })

  test('a range keeps its last days, totals from its own first one and averages the days before it', () => {
    const long = daysOf('2024-01-01', 800)
    const quarter = historyRows(long, 'votes', '3m')
    const year = historyRows(long, 'votes', '12m')
    expect(quarter).toHaveLength(91)
    expect(year).toHaveLength(365)
    expect(quarter[0]?.accumulated).toBe(800 - 90)
    expect(quarter.find((row) => row.bar !== null)?.average).not.toBeNull()
    expect(quarter.at(-1)?.date).toEqual(year.at(-1)?.date as Date)
  })

  test('under all a bar is a whole week from its Monday, and a week cut short has a total but no bar', () => {
    // A Wednesday: five days of a first week, seven whole ones, one day of a last.
    const weeks = historyRows(daysOf('2026-01-07', 5 + 49 + 1), 'votes', 'all')
    expect(weeks).toHaveLength(9)
    expect(weeks[0]).toMatchObject({ date: new Date('2026-01-07'), bar: null, accumulated: 15 })
    expect(weeks[1]).toMatchObject({ date: new Date('2026-01-12'), bar: 63, average: null })
    expect(weeks[5]?.average).toBeNull()
    expect(weeks[6]?.average).toBe(
      weeks.slice(1, 7).reduce((sum, week) => sum + (week.bar ?? 0), 0) / 6,
    )
    expect(weeks[8]).toMatchObject({ bar: null, average: null, accumulated: (55 * 56) / 2 })
  })

  test('the days of a range are its own, also where a bar is a week that spans two months', () => {
    // Thursday 29 January to Sunday 1 February, then a Monday.
    const spanning = daysOf('2026-01-29', 5)
    expect(byMonth(rangeDays(spanning, 'votes', 'all'), 'sum', formatFor('en'))).toBe(
      'Jan 2026: 6; Feb 2026: 9',
    )
    expect(rangeDays(daysOf('2024-01-01', 800), 'votes', '3m')).toHaveLength(91)
  })

  test('each metric reads its own series', () => {
    expect(historyMetrics.map((metric) => historyRows(days, metric, '3m')[0]?.bar)).toEqual([
      1, 2, 3, 4,
    ])
  })
})

describe('retention chart rows', () => {
  const days: StatsHistory['days'] = {
    ...daysOf('2026-01-05', 4),
    estimatorsReturned: [1, 0, 2, 3],
    roomsReturned: [0, 1, 1, 2],
    estimatorsReturning30d: [5, 6, 4, 7],
    roomsReturning30d: [2, 2, 1, 3],
  }

  test('as v1 drew them, users and rooms are accumulated from the first day, weekends included', () => {
    const rows = retentionRows(days, false)
    expect(rows.map((row) => row.users)).toEqual([1, 1, 3, 6])
    expect(rows.map((row) => row.rooms)).toEqual([0, 1, 2, 4])
    expect(rows.map((row) => row.date.toISOString().slice(0, 10))).toEqual([
      '2026-01-05',
      '2026-01-06',
      '2026-01-07',
      '2026-01-08',
    ])
  })

  test('with the 30-day switch, the figures are the 30-day counts as they are', () => {
    const rows = retentionRows(days, true)
    expect(rows.map((row) => row.users)).toEqual([5, 6, 4, 7])
    expect(rows.map((row) => row.rooms)).toEqual([2, 2, 1, 3])
  })

  test('no days is no rows', () => {
    expect(retentionRows(daysOf('2026-01-05', 0), false)).toEqual([])
    expect(retentionRows(daysOf('2026-01-05', 0), true)).toEqual([])
  })
})

describe('the people of a year who keep voting', () => {
  /** Months from January 2025 to the last day given; every cohort is 10 people, of whom `active` vote each month after. */
  const history = (length: number, active: number): StatsHistory => {
    const months = Math.ceil(length / 30.5)
    return {
      version: 1,
      computedAt: '2026-01-01T00:00:00.000Z',
      days: daysOf('2025-01-01', length),
      weeks: { from: '2024-12-30', estimatorsWtd: [], estimatorsWtdReturning: [] },
      months: {
        from: '2025-01',
        size: Array(months).fill(10),
        cohorts: Array.from({ length: months }, (_, own) => ({
          cohort: `2025-${String(own + 1).padStart(2, '0')}`,
          active: Array.from({ length: months }, (__, month) =>
            month < own ? null : month === own ? 10 : active + own,
          ),
        })),
      },
    }
  }

  test('a month is the share of all its first voters, from 1 to 12 months later', () => {
    // 151 days end on 31 May: five whole months.
    const { years, rows } = loyalty(history(151, 1))
    expect(years).toEqual(['2025'])
    expect(rows.map((row) => row.later)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    // One month later: January to April, with 1, 2, 3 and 4 of 10.
    expect(rows[0]?.shares['2025']).toBe(10 / 40)
    expect(rows[1]?.shares['2025']).toBe(6 / 30)
  })

  test('a point fewer than three months of first votes reach is none', () => {
    const { rows } = loyalty(history(151, 1))
    expect(rows.slice(2).map((row) => row.shares['2025'])).toEqual(Array(10).fill(null))
  })

  test('the month still running is left out', () => {
    // 150 days end on 30 May: May is not whole, so April is the last month.
    const { rows } = loyalty(history(150, 1))
    expect(rows[0]?.shares['2025']).toBe(6 / 30)
    expect(rows[1]?.shares['2025']).toBeNull()
  })

  test('a history too short to compare has no year', () => {
    expect(loyalty(history(59, 1))).toEqual({ years: [], rows: [] })
  })
})

describe('traffic', () => {
  const traffic = (visits: number[], switchedOn: string | null = null): Traffic => ({
    version: 1,
    computedAt: '2026-12-22T00:00:00.000Z',
    days: { from: '2026-12-01', pageViews: visits.map((value) => value * 2), visits },
    switchedOn,
    countries: [],
    devices: [],
    sources: [],
    pages: [],
  })

  test('a day is the mean of the seven days ending on it, null before there are seven', () => {
    const rows = trafficRows(traffic([1, 2, 3, 4, 5, 6, 7, 8]))
    expect(rows.map((row) => row.visits)).toEqual([null, null, null, null, null, null, 4, 5])
    expect(rows.at(-1)).toEqual({ date: new Date('2026-12-08'), visits: 5, pageViews: 10 })
  })

  test('no mean reaches over the day the counter changed', () => {
    const rows = trafficRows(
      traffic([...Array<number>(8).fill(100), ...Array<number>(8).fill(70)], '2026-12-08'),
    )
    expect(rows.map((row) => row.visits)).toEqual([
      ...Array(6).fill(null),
      100,
      100,
      ...Array(6).fill(null),
      70,
      70,
    ])
  })

  test('an answer from before the first visit has no row', () => {
    const none = traffic([])
    expect(trafficRows({ ...none, days: { ...none.days, from: null } })).toEqual([])
    expect(trafficTotals(none)).toEqual({ pageViews: 0, visits: 0 })
  })

  test('a list keeps its first entries with their share of the whole, and leaves out what is no name', () => {
    const entries = [
      { name: 'unknown', value: 50 },
      { name: 'IN', value: 30 },
      { name: 'US', value: 15 },
      { name: 'other', value: 5 },
    ]
    expect(rankedShares(entries, 1, (name) => name.length === 2)).toEqual([
      { name: 'IN', value: 30, share: 0.3 },
    ])
    expect(rankedShares([], 10)).toEqual([])
  })
})

describe('a series as text', () => {
  const points = [
    { date: new Date('2026-01-30'), value: 1000 },
    { date: new Date('2026-01-31'), value: 200 },
    { date: new Date('2026-02-01'), value: 5 },
  ]

  test('is a sum per month, or the last level of each', () => {
    expect(byMonth(points, 'sum', formatFor('en'))).toBe('Jan 2026: 1,200; Feb 2026: 5')
    expect(byMonth(points, 'last', formatFor('en'))).toBe('Jan 2026: 200; Feb 2026: 5')
  })

  test('dates its points from the first day', () => {
    expect(lastDays('2026-01-30', [1000, 200, 5], 3)).toEqual(points)
    expect(lastDays('2026-01-30', [1000, 200, 5], 1)).toEqual(points.slice(2))
  })
})
