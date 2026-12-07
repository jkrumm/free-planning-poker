import { expect, test } from 'bun:test'
import { v1Paths } from './urls.ts'
import urls from './urls.json'

const page = (name: string) => `apps/web/src/pages/${name}`

test('the list is the sitemap and the public pages, without API, room and framework files', () => {
  const sitemap =
    '<urlset><url><loc>https://free-planning-poker.com/</loc></url><url><loc>https://free-planning-poker.com/guide</loc></url></urlset>'
  const files = [
    '404.tsx',
    '_app.tsx',
    'analytics.tsx',
    'api/track-event.ts',
    'index.tsx',
    'room/[room].tsx',
  ]
  expect(v1Paths(sitemap, files.map(page))).toEqual(['/', '/analytics', '/guide'])
})

test('the committed list holds /analytics, which v1 omits from its sitemap', () => {
  expect(urls).toContain('/analytics')
  expect(urls).toContain('/')
})
