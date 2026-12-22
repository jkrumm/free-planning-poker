import type { LandingLocale } from '../data/landing-languages.ts'
import {
  sectionEntries,
  sections,
  visibleEntry,
  type Section,
  type SectionEntry,
} from './entries.ts'
import { inReadingOrder } from './docs.ts'
import { guideClusters } from './entry-schema.ts'
import { landingLanguage } from './landing.ts'
import { localePath } from './translations.ts'

export type Link = { title: string; href: string; description: string }

/** What a page of the generic section route gets: the entry (none on the index), the section's list and the links around it. */
export type SectionProps = {
  section: Section
  locale: LandingLocale
  entry: SectionEntry<Section> | undefined
  entries: SectionEntry<Section>[]
  related: Link[]
  cluster: Link | undefined
  siblings: Link[]
}

/** What a page of the blog route gets: the post (none on the index) and the list of posts the language shows. */
export type BlogProps = {
  locale: LandingLocale
  entry: SectionEntry<'blog'> | undefined
  entries: SectionEntry<'blog'>[]
}

/** What a page of the docs route gets: the page (none on the index) and the pages the language shows, in reading order. */
export type DocsProps = {
  locale: LandingLocale
  entry: SectionEntry<'docs'> | undefined
  entries: SectionEntry<'docs'>[]
}

/**
 * The paths of the documentation in one language: the index and one path per page, in the language's reading order, or
 * nothing while the language shows no page. `slug` is the address's part, never the collection id.
 */
export async function docsPaths(
  locale: LandingLocale = 'en',
): Promise<{ params: { slug: string | undefined }; props: DocsProps }[]> {
  const entries = inReadingOrder(await sectionEntries('docs', locale), landingLanguage(locale).tag)
  if (entries.length === 0) return []
  return [
    { params: { slug: undefined }, props: { locale, entry: undefined, entries } },
    ...entries.map((entry) => ({
      params: { slug: entry.slug },
      props: { locale, entry, entries },
    })),
  ]
}

/**
 * The paths of the blog in one language: the index and one path per post, or nothing while the language shows no post (an
 * empty index is a thin page, and the footer and the feed stay off with it). `slug` is the address's part, never the collection id.
 */
export async function blogPaths(
  locale: LandingLocale = 'en',
): Promise<{ params: { slug: string | undefined }; props: BlogProps }[]> {
  const entries = await sectionEntries('blog', locale)
  if (entries.length === 0) return []
  return [
    { params: { slug: undefined }, props: { locale, entry: undefined, entries } },
    ...entries.map((entry) => ({
      params: { slug: entry.slug },
      props: { locale, entry, entries },
    })),
  ]
}

/**
 * The paths of the collections in one language: /guides/x, /glossary/x, /vs/x and the index pages of the glossary and the comparisons, or /de/guides/x and so on.
 * The blog and the docs have their own routes. A section with nothing to show in this build and language gets no index page
 * either (an empty list is a thin page), and a draft has a route on beta only. `slug` is the address's part, never the
 * collection id, which carries the locale folder of a translation.
 */
export async function sectionPaths(
  locale: LandingLocale = 'en',
): Promise<{ params: { section: Section; slug: string | undefined }; props: SectionProps }[]> {
  const { tag } = landingLanguage(locale)
  const paths = []
  for (const section of sections) {
    if (section === 'blog' || section === 'docs') continue
    // The glossary lists alphabetically in the language's own order, every other section newest first.
    const found = await sectionEntries(section, locale)
    const entries =
      section === 'glossary'
        ? found.toSorted((a, b) =>
            (a.data.heading ?? a.data.title).localeCompare(b.data.heading ?? b.data.title, tag),
          )
        : found
    if (entries.length === 0) continue
    // The guides have no index: the guide's own end lists them, and /guides redirects to it (lib/redirects.ts).
    if (section !== 'guides')
      paths.push({
        params: { section, slug: undefined },
        props: {
          section,
          locale,
          entry: undefined,
          entries,
          related: [],
          cluster: undefined,
          siblings: [],
        },
      })
    for (const entry of entries) {
      // Links between entries are built only for targets this build shows, so no published page links a draft.
      const related: Link[] = []
      let cluster: Link | undefined
      const siblings: Link[] = []
      if (section === 'glossary') {
        for (const id of (await visibleEntry('glossary', entry.slug, locale))?.data.related ?? []) {
          const target = await visibleEntry('glossary', id, locale)
          if (target)
            related.push({
              title: target.data.heading ?? target.data.title,
              href: localePath(locale, `/glossary/${id}`),
              description: target.data.description,
            })
        }
        const guideId = (await visibleEntry('glossary', entry.slug, locale))?.data.guide
        const guide = guideId ? await visibleEntry('guides', guideId, locale) : undefined
        if (guide)
          cluster = {
            title: guide.data.heading ?? guide.data.title,
            href: localePath(locale, `/guides/${guide.slug}`),
            description: guide.data.description,
          }
      }
      if (section === 'guides') {
        for (const id of guideClusters) {
          const sibling = id === entry.slug ? undefined : await visibleEntry('guides', id, locale)
          if (sibling)
            siblings.push({
              title: sibling.data.heading ?? sibling.data.title,
              href: localePath(locale, `/guides/${id}`),
              description: sibling.data.description,
            })
        }
      }
      paths.push({
        params: { section, slug: entry.slug },
        props: { section, locale, entry, entries, related, cluster, siblings },
      })
    }
  }
  return paths
}
