import type { SitemapOptions } from '@astrojs/sitemap'
import type { IndexedEntry } from './content-index.ts'
import { visibleEntries } from './drafts.ts'
import {
  alternatesOf,
  landingLanguages,
  publishedLanguages,
  type LandingLanguage,
} from './landing.ts'
import { canonicalPath } from './canonical.ts'
import { searchPath } from './docs.ts'
import { siteOrigin } from './site.ts'
import type { Target } from './target.ts'

// The room app and the API share the origin (ARCHITECTURE.md, invariant 1); the sitemap never lists them, nor the landing
// challengers under /lab (lib/lab.ts), which only the beta build holds.
const notTheSite = /^\/(?:room|_room|api|lab)(?:\/|$)/

const addressOf = (entry: IndexedEntry) => `/${entry.section}/${entry.id}`

/**
 * The sitemap's filter and lastmod. Drafts go through visibleEntries, the one draft rule, so production lists none.
 * lastmod is the entry's updated date, or its published date while it was never updated: it moves only when the content does.
 * The alternates of the landing page's published versions are the ones the pages name (lib/landing.ts): the
 * integration's own i18n pairing knows no x-default, so serialize writes them over its result.
 */
export function sitemapOptions(
  target: Target,
  entries: IndexedEntry[],
  pillarDate: Date,
  /** /data's date. Its draft state needs nothing here: a build that does not show it builds no page to list. */
  reportDate?: Date,
  languages: LandingLanguage[] = landingLanguages,
): NonNullable<SitemapOptions> {
  const published = publishedLanguages(languages)
  const visible = new Set(visibleEntries(entries, target).map(addressOf))
  const known = new Set(entries.map(addressOf))
  // The pillar is the one entry of its own collection, not of a section: its date is passed in.
  const dated = new Map<string, Date>([
    ['/guide', pillarDate],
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
      // The search page is noindex.
      if (notTheSite.test(path) || path === searchPath) return false
      return !known.has(path) || visible.has(path)
    },
    serialize: (item) => {
      const path = new URL(item.url, siteOrigin).pathname
      const date = dated.get(path)
      const alternates = alternatesOf(canonicalPath(path), languages)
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
