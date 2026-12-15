import { describe, expect, test } from 'bun:test'
import { countRetention } from './retention.ts'

/** The seed's hand count (apps/api/test/import/v1-fixture.seed.sql), on its three devices. */
const days = (entries: Record<string, string[]>) =>
  new Map(Object.entries(entries).map(([day, ids]) => [day, new Set(ids)]))

const devices = days({
  '2025-01-06': ['A'],
  '2025-01-08': ['A', 'B'],
  '2025-01-31': ['B'],
  '2025-02-10': ['A', 'C'],
  '2025-02-28': ['C'],
  '2025-03-03': ['B'],
})

describe('countRetention', () => {
  const counts = countRetention({
    active: devices,
    from: '2025-01-06',
    to: '2025-03-31',
    cohortDays: (day) => day === '2025-01-31' || day === '2025-02-28',
  })
  const on = (day: string) => counts.get(day)

  test('a device returns once, on its second day', () => {
    expect(['2025-01-08', '2025-01-31', '2025-02-28'].map((day) => on(day)?.returned)).toEqual([
      1, 1, 1,
    ])
    expect(on('2025-02-10')?.returned).toBe(0)
    expect(on('2025-03-03')?.returned).toBe(0)
  })

  test('the 30 days end on the day and count a device with two days up to it', () => {
    expect(on('2025-01-08')?.returning30d).toBe(1)
    expect(on('2025-02-06')?.returning30d).toBe(2)
    expect(on('2025-02-07')?.returning30d).toBe(1)
    expect(on('2025-02-28')?.returning30d).toBe(3)
  })

  test('a week runs from its Monday to the day and knows who came before the Monday', () => {
    expect(on('2025-01-08')).toMatchObject({ wtd: 2, wtdReturning: 0 })
    expect(on('2025-01-31')).toMatchObject({ wtd: 1, wtdReturning: 1 })
    expect(on('2025-02-06')).toMatchObject({ wtd: 0, wtdReturning: 0 })
    expect(on('2025-02-10')).toMatchObject({ wtd: 2, wtdReturning: 1 })
  })

  test('a cohort is the month of a first day, counted from the first of the month, on the days asked for', () => {
    expect(on('2025-01-31')?.cohorts).toEqual(new Map([['2025-01', 2]]))
    expect(on('2025-02-28')?.cohorts).toEqual(
      new Map([
        ['2025-01', 1],
        ['2025-02', 1],
      ]),
    )
    expect(on('2025-02-10')?.cohorts.size).toBe(0)
  })

  test('every day of the range has counts, a day without activity too', () => {
    expect([...counts.keys()]).toHaveLength(85)
    expect(on('2025-03-31')).toMatchObject({ returned: 0, returning30d: 1, wtd: 0 })
  })
})
