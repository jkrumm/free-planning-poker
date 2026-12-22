import { expect, test } from 'bun:test'
import { countVisits } from './visits.ts'

const at = (time: string) => ({ at: Date.parse(`2026-05-01T${time}Z`), source: null })

test('a visit ends after 30 minutes without a view and takes the source of its first one', () => {
  const visits = countVisits({
    users: new Map([['a', { device: 'mobile', country: 'DE' }]]),
    views: new Map([
      // Out of order, as a dump may be: 10:00 and 10:29 are one visit, 11:00 another.
      ['a', [at('11:00:00'), { ...at('10:00:00'), source: 'google_ads' }, at('10:29:00')]],
      ['gone', [at('12:00:00')]],
    ]),
  })
  expect(visits.total).toEqual(new Map([['2026-05-01', 3]]))
  expect(visits.sources.get('2026-05-01')).toEqual(
    new Map([
      ['ads', 1],
      ['direct', 2],
    ]),
  )
  expect(visits.countries.get('2026-05-01')).toEqual(
    new Map([
      ['DE', 2],
      ['unknown', 1],
    ]),
  )
})
