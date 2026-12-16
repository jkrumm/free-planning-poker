import { describe, expect, test } from 'bun:test'
import type { StatsHistory } from './contract.ts'
import {
  change,
  cohortCells,
  cohortMonths,
  historyMetrics,
  historyRows,
  retentionRows,
  returningShareRows,
  tablesPeaks,
  topFigures,
  weekChange,
  votesByDeck,
} from './model.ts'

describe('statistics model', () => {
  test('the top row is votes, new users, rounds, then the tables open', () => {
    expect(topFigures).toEqual(['votes', 'estimatorsNew', 'rounds', 'tablesOpen'])
  })

  test('a change with no previous week is not printed', () => {
    expect(change(null)).toBeUndefined()
    expect(change(0.125)).toBe('+13%')
    expect(change(-0.5)).toBe('−50%')
  })

  test('a played deck lists every card in its order, with 0 votes where the answer has none', () => {
    const [deck] = votesByDeck([
      { deck: 't-shirt', label: 'XL', votes: 2 },
      { deck: 't-shirt', label: 'S', votes: 4 },
    ])
    expect(deck?.cards).toEqual([
      { label: 'XS', votes: 0 },
      { label: 'S', votes: 4 },
      { label: 'M', votes: 0 },
      { label: 'L', votes: 0 },
      { label: 'XL', votes: 2 },
      { label: 'XXL', votes: 0 },
    ])
  })

  test('the change shows from the first working day, whenever last week held a value above 0', () => {
    expect(weekChange(5, 4)).toBe('+25%')
    expect(weekChange(0, 4)).toBe('−100%')
    expect(weekChange(3, 3)).toBe('0%')
  })

  test('the change is absent only when last week had no value or 0', () => {
    expect(weekChange(5, 0)).toBeUndefined()
    expect(weekChange(5, undefined)).toBeUndefined()
    expect(weekChange(undefined, 4)).toBeUndefined()
  })

  // 2026-12-16 is a Wednesday: Monday to Wednesday of 14 Dec and of 7 Dec.
  const peaks = [
    { day: '2026-12-06', peak: 90 },
    { day: '2026-12-07', peak: 20 },
    { day: '2026-12-09', peak: 30 },
    { day: '2026-12-10', peak: 70 },
    { day: '2026-12-14', peak: 25 },
    { day: '2026-12-15', peak: 40 },
  ]

  test('the most tables at once is the highest daily peak of the working days so far, and now', () => {
    expect(tablesPeaks(peaks, '2026-12-16T09:00:00.000Z', 3, 33)).toEqual({
      current: 40,
      previous: 30,
    })
    expect(tablesPeaks(peaks, '2026-12-16T09:00:00.000Z', 3, 55).current).toBe(55)
  })

  test('the tables of last week are absent without a sampled day in the same days', () => {
    expect(tablesPeaks(peaks.slice(4), '2026-12-16T09:00:00.000Z', 3, 2).previous).toBeUndefined()
    expect(tablesPeaks([], '2026-12-16T09:00:00.000Z', 3, 2)).toEqual({
      current: 2,
      previous: undefined,
    })
  })

  test('from Saturday on all five working days count, and the tables open then are no peak of them', () => {
    const saturday = '2026-12-19T09:00:00.000Z'
    expect(tablesPeaks(peaks, saturday, 5, 99)).toEqual({ current: 40, previous: 70 })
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
  const rows = historyRows(daysOf('2026-01-05', 40), 'votes')

  test('the accumulated sum runs over every day, weekends included', () => {
    expect(rows).toHaveLength(40)
    expect(rows.at(-1)?.accumulated).toBe((40 * 41) / 2)
    expect(rows.slice(0, 7).map((row) => row.accumulated)).toEqual([1, 3, 6, 10, 15, 21, 28])
  })

  test('a bar is a working day: Saturday and Sunday have none', () => {
    expect(rows.slice(0, 7).map((row) => row.bar)).toEqual([1, 2, 3, 4, 5, null, null])
    expect(rows.filter((row) => row.bar !== null)).toHaveLength(30)
  })

  test('the average is over the last 30 working days, and null before there are 30', () => {
    const working = rows.filter((row) => row.bar !== null)
    expect(working.slice(0, 29).map((row) => row.average)).toEqual(Array(29).fill(null))
    const first = working.reduce((sum, row) => sum + (row.bar ?? 0), 0) / 30
    expect(working[29]?.average).toBe(first)
    // A weekend carries no average: the line is drawn through it.
    expect(rows.filter((row) => row.bar === null).map((row) => row.average)).toEqual(
      Array(10).fill(null),
    )
  })

  test('the average moves on with the 30 working days it ends on', () => {
    const longer = historyRows(daysOf('2026-01-05', 47), 'votes')
    const working = longer.filter((row) => row.bar !== null)
    const last = working.at(-1)
    // Days 6 to 35 of the working days: the first five of the series are out.
    const window = working.slice(-30).map((row) => row.bar ?? 0)
    expect(window[0]).toBe(working[working.length - 30]?.bar ?? -1)
    expect(last?.average).toBe(window.reduce((sum, value) => sum + value, 0) / 30)
  })

  test('the weekday follows the first day of the series', () => {
    // 2024-01-19, the first day of v1's history, is a Friday.
    const friday = historyRows(daysOf('2024-01-19', 4), 'votes')
    expect(friday.map((row) => row.bar)).toEqual([1, null, null, 4])
    expect(friday.map((row) => row.date.toISOString().slice(0, 10))).toEqual([
      '2024-01-19',
      '2024-01-20',
      '2024-01-21',
      '2024-01-22',
    ])
  })

  test('the metric switch picks the series: votes first, then rounds, new users and rooms created', () => {
    expect(historyMetrics).toEqual(['votes', 'rounds', 'estimatorsNew', 'roomsCreated'])
    const days = daysOf('2026-01-05', 3)
    expect(historyRows(days, 'rounds').map((row) => row.accumulated)).toEqual([2, 6, 12])
    expect(historyRows(days, 'estimatorsNew').map((row) => row.bar)).toEqual([3, 6, 9])
    expect(historyRows(days, 'roomsCreated').map((row) => row.bar)).toEqual([4, 8, 12])
  })

  test('no days is no rows', () => {
    expect(historyRows({ ...daysOf('2026-01-05', 0) }, 'votes')).toEqual([])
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

describe('weekly returning share', () => {
  test('the share is returning over all users of the week, and a week with no users is a gap', () => {
    const rows = returningShareRows({
      from: '2026-11-30',
      estimatorsWtd: [10, 0, 8],
      estimatorsWtdReturning: [4, 0, 6],
    })
    expect(rows.map((row) => row.share)).toEqual([0.4, null, 0.75])
    expect(rows.map((row) => row.date.toISOString().slice(0, 10))).toEqual([
      '2026-11-30',
      '2026-12-07',
      '2026-12-14',
    ])
  })

  test('no weeks is no rows', () => {
    expect(
      returningShareRows({ from: '2026-11-30', estimatorsWtd: [], estimatorsWtdReturning: [] }),
    ).toEqual([])
  })
})

describe('cohort grid cells', () => {
  // Four months from 2026-09: the cohorts of September and October, the answer's `active` counted from `from`.
  const months: StatsHistory['months'] = {
    from: '2026-09',
    size: [10, 4, 0, 6],
    cohorts: [
      { cohort: '2026-09', active: [10, 5, 2, 1] },
      { cohort: '2026-10', active: [null, 4, 3, null] },
      { cohort: '2026-12', active: [null, null, null, 6] },
    ],
  }

  test('a cell is the cohort active in month M+k over its size, from its own month on', () => {
    const cells = cohortCells(months)
    const of = (cohort: string) => cells.filter((cell) => cell.cohort === cohort)
    expect(of('2026-09').map((cell) => [cell.later, cell.share])).toEqual([
      [0, 1],
      [1, 0.5],
      [2, 0.2],
      [3, 0.1],
    ])
    expect(of('2026-10').map((cell) => [cell.later, cell.share])).toEqual([
      [0, 1],
      [1, 0.75],
    ])
    expect(of('2026-09')[1]).toMatchObject({ active: 5, size: 10 })
  })

  test('an empty cohort and a month the answer does not reach are no cell', () => {
    const cells = cohortCells(months)
    expect(cells.filter((cell) => cell.cohort === '2026-11')).toEqual([])
    expect(cells.filter((cell) => cell.cohort === '2026-10' && cell.later > 1)).toEqual([])
    expect(cells.filter((cell) => cell.cohort === '2026-12').map((cell) => cell.later)).toEqual([0])
  })

  test('a cohort the job wrote no row for has no cell', () => {
    const quiet = cohortCells({ from: '2026-09', size: [3], cohorts: [] })
    expect(quiet).toEqual([])
  })

  test('the columns are 0 to 12 months later and no cell is further out', () => {
    const size = Array.from({ length: 20 }, () => 2)
    const active = Array.from({ length: 20 }, () => 1)
    const cells = cohortCells({ from: '2025-01', size, cohorts: [{ cohort: '2025-01', active }] })
    expect(cells.map((cell) => cell.later)).toEqual(Array.from({ length: 13 }, (_, later) => later))
    expect(cells.every((cell) => cell.share === 0.5)).toBe(true)
  })

  test('the rows are the last 24 months of the answer, oldest first, across a year end', () => {
    const size = Array.from({ length: 30 }, () => 1)
    const rows = cohortMonths({ from: '2024-07', size, cohorts: [] })
    expect(rows).toHaveLength(24)
    expect(rows[0]).toBe('2025-01')
    expect(rows.at(-1)).toBe('2026-12')
    expect(cohortMonths({ from: '2026-11', size: [1, 2], cohorts: [] })).toEqual([
      '2026-11',
      '2026-12',
    ])
  })

  test('only the rows shown give cells', () => {
    const size = Array.from({ length: 30 }, () => 1)
    const active = Array.from({ length: 30 }, () => 1)
    const cells = cohortCells({
      from: '2024-07',
      size,
      cohorts: [
        { cohort: '2024-07', active },
        { cohort: '2026-12', active: [...Array(29).fill(null), 1] },
      ],
    })
    expect(new Set(cells.map((cell) => cell.cohort))).toEqual(new Set(['2026-12']))
  })

  test('no months is no cells and no rows', () => {
    const none: StatsHistory['months'] = { from: '2026-12', size: [], cohorts: [] }
    expect(cohortCells(none)).toEqual([])
    expect(cohortMonths(none)).toEqual([])
  })
})
