/**
 * The lastmod of the pages no content entry dates (docs/v9/research/r29-site-seo-2026.md, section 1: never the build
 * time). src/data/page-dates.json holds, for each page, a hash of what the page says (lib/page-sources.ts) and when that
 * hash last changed. It is committed, so two builds of a commit write the same dates, in a checkout of any depth.
 * page-dates.test.ts fails while a page's words and its hash differ; scripts/page-dates.ts restamps.
 */
import type { IndexedEntry } from './content-index.ts'
import { localePath, withoutLocale } from './translations.ts'

export type PageDates = Record<string, { date: string; hash: string }>

// The sections whose index page lists its entries; the guides have none (lib/section-paths.ts).
const hubSections: ReadonlySet<string> = new Set(['blog', 'glossary', 'vs', 'docs'])

/** The pages the sitemap lists with no lastmod, each with its reason. */
export function undated(path: string): boolean {
  // /analytics shows figures that are read at every build: a date would be the build's, not the content's.
  return withoutLocale(path) === '/analytics'
}

const hashOf = (text: string) =>
  new Bun.CryptoHasher('sha256').update(text).digest('hex').slice(0, 16)

/** The manifest for these sources: an unchanged page keeps its date, a new or changed one gets `now`. */
export function restamp(
  previous: PageDates,
  sources: Record<string, string>,
  now: string,
): PageDates {
  return Object.fromEntries(
    Object.keys(sources)
      .toSorted()
      .map((path) => {
        const hash = hashOf(sources[path] ?? '')
        const old = previous[path]
        return [path, old?.hash === hash ? old : { date: now, hash }] as const
      }),
  )
}

// The pending release lead shows on /roadmap until a release consumes it, so it is stamped on its own.
export const roadmapLead = '/roadmap#lead'

/** The date of each page in the manifest. /roadmap also shows the releases, so it moves with the newest one. */
export function pageLastmods(dates: PageDates, newestRelease: Date): Map<string, Date> {
  const out = new Map(
    Object.entries(dates).map(([path, { date }]) => [path, new Date(date)] as const),
  )
  const roadmap = [out.get('/roadmap'), out.get(roadmapLead), newestRelease]
  out.delete(roadmapLead)
  if (out.has('/roadmap'))
    out.set('/roadmap', new Date(Math.max(...roadmap.map((date) => date?.getTime() ?? 0))))
  return out
}

/** The newest date of the entries each section index lists, by the index's address. Pass the listed entries only. */
export function hubDates(listed: IndexedEntry[]): Map<string, Date> {
  const out = new Map<string, Date>()
  for (const { section, locale, data } of listed) {
    if (!hubSections.has(section)) continue
    const path = localePath(locale, `/${section}`)
    const date = data.updated ?? data.published
    const newest = out.get(path)
    if (newest === undefined || date > newest) out.set(path, date)
  }
  return out
}
