import { describe, expect, test } from 'bun:test'
import { countryCode, deviceClass, pageGroup, ranked, sourceGroup } from './traffic.ts'

describe('traffic groups', () => {
  test.each([
    [null, 'direct'],
    ['https://free-planning-poker.com/', 'direct'],
    ['google_ads', 'ads'],
    ['https://ads.google.com/', 'ads'],
    ['https://www.google.com/', 'search'],
    ['https://duckduckgo.com/', 'search'],
    ['https://teams.microsoft.com/l/channel/x', 'chat'],
    ['https://statics.teams.cdn.office.net/', 'chat'],
    ['teams', 'chat'],
    ['https://mail.google.com/', 'sites'],
    ['https://github.com/jkrumm', 'sites'],
    ['cv', 'sites'],
  ] as const)('%s is %s', (source, group) => {
    expect(sourceGroup(source)).toBe(group)
  })

  test('devices, countries and pages', () => {
    expect([
      deviceClass('laptop'),
      deviceClass('mobile'),
      deviceClass('smarttv'),
      deviceClass(null),
    ]).toEqual(['desktop', 'mobile', 'other', 'other'])
    expect([countryCode('DE'), countryCode(null), countryCode('x')]).toEqual([
      'DE',
      'unknown',
      'unknown',
    ])
    expect(['/', '/de', '/room/:slug', '/de/guide', '/blog/a'].map(pageGroup)).toEqual([
      'HOME',
      'HOME',
      'ROOM',
      'GUIDE',
      'other',
    ])
  })

  test('a list folds entries under ten into other, which comes last', () => {
    expect(
      ranked(
        new Map([
          ['AT', 9],
          ['DE', 50],
          ['CH', 10],
          ['FR', 4],
          ['other', 30],
        ]),
      ),
    ).toEqual([
      { name: 'DE', value: 50 },
      { name: 'CH', value: 10 },
      { name: 'other', value: 43 },
    ])
  })
})
