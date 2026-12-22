import { expect, test } from 'bun:test'
import { visitLines } from './visits.ts'

test('shows a visit with its stored query, and nothing of another host', () => {
  const host = 'next.example.com'
  expect(
    visitLines(
      [
        { hostname: host, urlPath: '/', urlQuery: 'utm_source=google_ads', eventName: '' },
        { hostname: host, urlPath: '/', eventName: 'landing_cta' },
        { hostname: 'example.com', urlPath: '/guide' },
        { urlPath: '/unknown' },
      ],
      host,
    ),
  ).toEqual(['page view /?utm_source=google_ads', 'event landing_cta /'])
})
