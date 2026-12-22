import { describe, expect, test } from 'bun:test'
import fixture from '../../../test/fixtures/stats.json'
import { parseStats, parseTraffic } from './contract.ts'

describe('the stats answer', () => {
  test('reads one from before the agreement and the seven days as one without them', () => {
    const old = parseStats({ ...fixture, agreement: undefined, last7: undefined })
    expect(old).toBeDefined()
    expect(old?.agreement).toBeUndefined()
    expect(old?.last7).toBeUndefined()
  })

  test('refuses an agreement that is not one', () => {
    expect(parseStats({ ...fixture, agreement: { byVoters: [] } })).toBeUndefined()
  })
})

describe('the traffic answer', () => {
  const traffic = {
    version: 1,
    computedAt: '2026-12-22T00:00:00.000Z',
    days: { from: null, pageViews: [], visits: [] },
    switchedOn: null,
    countries: [{ name: 'DE', value: 12 }],
    devices: [],
    sources: [],
    pages: [],
  }

  test('is read whole, an empty one too', () => {
    expect(parseTraffic(traffic)).toEqual(traffic as never)
  })

  test.each([
    ['another version', { ...traffic, version: 2 }],
    ['a day that is no day', { ...traffic, switchedOn: 'soon' }],
    ['an entry without a value', { ...traffic, countries: [{ name: 'DE' }] }],
    ['null', null],
  ])('refuses %s', (_, answer) => {
    expect(parseTraffic(answer)).toBeUndefined()
  })
})
