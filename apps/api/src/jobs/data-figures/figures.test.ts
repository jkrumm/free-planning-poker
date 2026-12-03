import { describe, expect, test } from 'bun:test'
import { changes, type FiguresFile, MINIMUM, periodBefore, publish } from './figures.ts'

const row = { series: '', cell: 'all', count: 100, total: 100, rooms: 10, value: 40 }

const file = (value: number): FiguresFile => ({
  version: 1,
  generatedOn: '2026-12-01',
  period: { from: '2025-12-01', to: '2026-11-30' },
  minimum: MINIMUM,
  figures: [
    {
      id: 'consensus',
      query: 'consensus.sql',
      sha256: '',
      measure: 'rate',
      span: { from: '2025-12-01', to: '2026-11-30' },
      cells: [publish({ ...row, value })],
    },
  ],
})

describe('the yearly figures', () => {
  test('the period is the twelve full months before the month of the run', () => {
    expect(periodBefore('2026-12-03')).toEqual({
      from: '2025-12-01',
      to: '2026-11-30',
      until: '2026-12-01',
    })
    expect(periodBefore('2027-01-31')).toEqual({
      from: '2026-01-01',
      to: '2026-12-31',
      until: '2027-01-01',
    })
    expect(periodBefore('2025-03-01').to).toBe('2025-02-28')
  })

  test('a cell under either minimum loses every number', () => {
    expect(publish(row)).toEqual(row)
    const hidden = { series: '', cell: 'all', suppressed: true as const }
    expect(publish({ ...row, count: MINIMUM.count - 1 })).toEqual(hidden)
    expect(publish({ ...row, rooms: MINIMUM.rooms - 1 })).toEqual(hidden)
  })

  test('a rerun names each cell whose number moved', () => {
    expect(changes(file(40), file(40))).toEqual([])
    expect(changes(file(40), file(50))).toEqual(['consensus all: 40.0 % of 100 -> 50.0 % of 100'])
  })
})
