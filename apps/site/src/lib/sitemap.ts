import type { SitemapOptions } from '@astrojs/sitemap'
import pageDates from '../data/page-dates.json'
import { readPillarIndex, readReleaseDate, type IndexedEntry } from './content-index.ts'
import { visibleEntries } from './drafts.ts'
import {
  alternatesOf,
  landingLanguages,
  publishedLanguages,
  type LandingLanguage,
} from './landing.ts'
import { canonicalPath } from './canonical.ts'
import { hubDates, pageLastmods } from './page-dates.ts'
import { siteOrigin } from './site.ts'
import type { Target } from './target.ts'
import { contentDraft, localePath, type PageIndex } from './translations.ts'

// The room app and the API share the origin (ARCHITECTURE.md, invariant 1); the sitemap never lists them.
const notTheSite = /^\/(?:room|_room|api)(?:\/|$)/

const addressOf = (entry: IndexedEntry) => localePath(entry.locale, `/${entry.section}/${entry.id}`)

/**
 * The sitemap's filter and lastmod. Drafts go through visibleEntries, the one draft rule, so production lists none; every
 * entry of a language whose content is a draft is one (contentDraft). lastmod is the entry's updated date, or its published
 * date while it was never updated: it moves only when the content does. A section index takes its newest entry's date, a page
 * with no entry the date its words last changed (lib/page-dates.ts). The alternates of every page are the ones the
 * pages name (lib/landing.ts, alternatesOf): the integration's own i18n pairing knows no x-default, so serialize writes them
 * over its result. `index` stands in for the page index in tests.
 */
export function sitemapOptions(
  target: Target,
  entries: IndexedEntry[],
  pillarDate: Date,
  /** /data's date. Its draft state needs nothing here: a build that does not show it builds no page to list. */
  reportDate?: Date,
  languages: LandingLanguage[] = landingLanguages,
  index?: PageIndex,
  /** The dates of the pages no entry dates (lib/page-dates.ts). */
  pages: Map<string, Date> = pageLastmods(pageDates, readReleaseDate()),
): NonNullable<SitemapOptions> {
  const published = publishedLanguages(languages)
  const shown = entries.map((entry) => ({
    ...entry,
    data: { ...entry.data, draft: entry.data.draft || contentDraft(entry.locale, languages) },
  }))
  const listed = visibleEntries(shown, target)
  const visible = new Set(listed.map(addressOf))
  const known = new Set(entries.map(addressOf))
  // The pillar is the one entry of its own collection, not of a section: the English date is passed in, a translation's
  // read from its file.
  const translatedPillars = readPillarIndex().filter((pillar) => pillar.locale !== 'en')
  const dated = new Map<string, Date>([
    ...pages,
    ...hubDates(listed),
    ['/guide', pillarDate],
    ...translatedPillars.map(
      (pillar) => [localePath(pillar.locale, '/guide'), pillar.data.date] as const,
    ),
    ...(reportDate ? ([['/data', reportDate]] as const) : []),
    ...entries.map(
      (entry) => [addressOf(entry), entry.data.updated ?? entry.data.published] as const,
    ),
  ])
  return {
    ...(published.length > 1 && {
      i18n: {
        defaultLocale: 'en',
        locales: Object.fromEntries(published.map((language) => [language.locale, language.tag])),
      },
    }),
    filter: (url) => {
      const path = new URL(url).pathname
      if (notTheSite.test(path)) return false
      return !known.has(path) || visible.has(path)
    },
    serialize: (item) => {
      const path = new URL(item.url, siteOrigin).pathname
      const date = dated.get(path)
      const alternates = alternatesOf(canonicalPath(path), languages, index)
      const { links: _paired, ...page } = item
      return {
        ...page,
        ...(alternates.length > 0 && {
          links: alternates.map(({ hreflang, href }) => ({ lang: hreflang, url: href })),
        }),
        ...(date !== undefined && { lastmod: date.toISOString() }),
      }
    },
  }
}
