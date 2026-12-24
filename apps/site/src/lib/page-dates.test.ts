import { describe, expect, test } from 'bun:test'
import manifest from '../data/page-dates.json'
import { readContentIndex, readEntryDate } from './content-index.ts'
import { changedUrls } from './indexnow.ts'
import { hubDates, pageLastmods, restamp, roadmapLead, type PageDates } from './page-dates.ts'
import { pageSources } from './page-sources.ts'
import { sitemapOptions } from './sitemap.ts'
import { siteOrigin } from './site.ts'

const later = '2099-01-01T00:00:00.000Z'
const release = new Date('2026-01-01T00:00:00Z')

function lastmodOf(dates: PageDates, path: string): string | undefined {
  const options = sitemapOptions(
    'production',
    readContentIndex(),
    readEntryDate(),
    undefined,
    undefined,
    undefined,
    pageLastmods(dates, release),
  )
  const item = options.serialize?.({ url: `${siteOrigin}${path}` })
  return item && 'lastmod' in item ? item.lastmod : undefined
}

describe('the dates of the pages without a content entry', () => {
  test('the manifest is current: run bun apps/site/scripts/page-dates.ts after changing a page', async () => {
    const stored = manifest as PageDates
    const stamped = restamp(stored, await pageSources(), later)
    // A release consumes the lead with no restamp; its own date is newer than the entry it leaves.
    const moved = Object.keys({ ...stored, ...stamped }).filter(
      (path) =>
        !(path === roadmapLead && stamped[path] === undefined) &&
        stamped[path]?.hash !== stored[path]?.hash,
    )
    expect(moved).toEqual([])
  })

  test('a changed landing page string moves its lastmod, and IndexNow lists the address', async () => {
    const sources = await pageSources()
    const before = restamp(manifest, sources, later)
    const after = restamp(before, { ...sources, '/': `${sources['/']} and one more word` }, later)

    expect(lastmodOf(after, '/')).toBe(later)
    expect(lastmodOf(after, '/')).not.toBe(lastmodOf(before, '/'))
    expect(lastmodOf(after, '/de')).toBe(lastmodOf(before, '/de'))
    const url = `${siteOrigin}/`
    expect(
      changedUrls(
        new Map([[url, lastmodOf(before, '/')]]),
        new Map([[url, lastmodOf(after, '/')]]),
      ),
    ).toEqual([url])
  })

  test('an unchanged page keeps its date, and a page that is gone leaves the manifest', () => {
    const first = restamp({}, { '/a': 'one', '/b': 'two' }, '2026-01-01T00:00:00.000Z')
    const second = restamp(first, { '/a': 'one' }, later)
    expect(second).toEqual({ '/a': first['/a']! })
  })

  test('the roadmap moves with a release', () => {
    const dates = restamp({}, { '/roadmap': 'plans' }, '2026-01-01T00:00:00.000Z')
    const released = new Date('2026-03-01T00:00:00Z')
    expect(pageLastmods(dates, released).get('/roadmap')).toEqual(released)
  })

  test('a hub takes the newest date of the entries it lists', () => {
    const entry = (id: string, published: string, updated?: string) => ({
      section: 'blog' as const,
      locale: 'de' as const,
      id,
      data: {
        draft: false,
        published: new Date(published),
        updated: updated === undefined ? undefined : new Date(updated),
      },
    })
    const dates = hubDates([entry('a', '2026-05-01', '2026-07-01'), entry('b', '2026-06-01')])
    expect([...dates]).toEqual([['/de/blog', new Date('2026-07-01')]])
  })
})
