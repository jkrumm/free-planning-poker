import { getCollection, getEntry, render } from 'astro:content'
import type { LandingLocale } from '../data/landing-languages.ts'
import type { Visible } from './chrome.ts'
import { visibleEntries } from './drafts.ts'
import type { DocsData, EntryData, GlossaryData, PillarData, VsData } from './entry-schema.ts'
import type { Section } from './sections.ts'
import { target } from './target.ts'
import { contentDraft, entriesIn } from './translations.ts'

export { sections } from './sections.ts'
export type { Section } from './sections.ts'

/**
 * Astro's `render` takes its own entry type, which no one section type here matches. The entries are Astro's at runtime,
 * so this is the one place that narrows them for it.
 */
export const renderEntry = (entry: { id: string; body?: string }) => render(entry as never)

type SectionData = {
  guides: EntryData
  glossary: GlossaryData
  vs: VsData
  blog: EntryData
  docs: DocsData
}

/** `id` is the collection's ('de/decks' for a translation), `slug` the part of the address ('decks'), `locale` the language. */
export type SectionEntry<S extends Section> = {
  id: string
  slug: string
  locale: LandingLocale
  body?: string
  data: SectionData[S]
}

type CollectionEntry<S extends Section> = { id: string; body?: string; data: SectionData[S] }

/**
 * The entries of a section in one language that this build shows, newest first. The only reader of the collections. An
 * English list never holds a translation; every entry of a language whose content is a draft is a draft (contentDraft),
 * and so is the translation of an English draft (entriesIn).
 */
export async function sectionEntries<S extends Section>(
  section: S,
  locale: LandingLocale = 'en',
): Promise<SectionEntry<S>[]> {
  // getCollection's name is a union here, so its entry type is too; every section's schema extends entrySchema.
  const all = (await getCollection(section)) as unknown as CollectionEntry<S>[]
  return visibleEntries(entriesIn(all, locale), target).toSorted(
    (a, b) => b.data.published.getTime() - a.data.published.getTime(),
  )
}

type Shown = Visible

const shown = new Map<LandingLocale, Promise<Shown>>()

/**
 * Which of the sections that have a page of their own this build shows: the header and the footer link a page only while
 * it exists. Read once per build, not once per page (an empty collection warns on every read).
 */
export function shownSections(locale: LandingLocale = 'en'): Promise<Shown> {
  const known = shown.get(locale)
  if (known) return known
  const reading = Promise.all([
    sectionEntries('blog', locale),
    sectionEntries('docs', locale),
    sectionEntries('vs', locale),
    sectionEntries('glossary', locale),
  ]).then(([blog, docs, vs, glossary]) => ({
    blog: blog.length > 0,
    docs: docs.length > 0,
    glossary: glossary.length > 0,
    vs: vs.length > 0,
  }))
  shown.set(locale, reading)
  return reading
}

type PillarEntry = { id: string; body?: string; data: PillarData }

/** The pillar guide at /guide: published, and the same in every build. Another locale reads pillar/<locale>/guide.md. */
export async function pillarEntry(locale: LandingLocale = 'en'): Promise<PillarEntry> {
  const id = locale === 'en' ? 'guide' : `${locale}/guide`
  const entry = await getEntry('pillar', id)
  if (!entry) throw new Error(`src/content/pillar/${id}.md is missing`)
  return entry as unknown as PillarEntry
}

/** The pillar guide of a translation, from pillar/<locale>/guide.md: undefined when it is absent or this build does not show it. */
export async function translatedPillar(locale: LandingLocale): Promise<PillarEntry | undefined> {
  const entry = (await getEntry('pillar', `${locale}/guide`)) as unknown as PillarEntry | undefined
  if (!entry) return undefined
  const draft = entry.data.draft || (await pillarEntry()).data.draft || contentDraft(locale)
  return visibleEntries([{ ...entry, data: { ...entry.data, draft } }], target)[0]
}

/** The pillar guide a page in `locale` links: that language's own when this build shows it, else the English one. */
export async function linkedPillar(locale: LandingLocale): Promise<PillarEntry> {
  return (locale !== 'en' && (await translatedPillar(locale))) || (await pillarEntry())
}

/** The yearly figures page at /data, if this build shows it: while it is a draft, only beta does. */
export async function reportEntry(): Promise<SectionEntry<'blog'> | undefined> {
  const entry = await getEntry('report', 'data')
  if (!entry) throw new Error('src/content/report/data.md is missing')
  const report = entry as unknown as CollectionEntry<'blog'>
  return visibleEntries([{ ...report, slug: report.id, locale: 'en' as const }], target)[0]
}

/** One entry of a section in a language if this build shows it. A link from one page to another entry goes through here. */
export async function visibleEntry<S extends Section>(
  section: S,
  slug: string,
  locale: LandingLocale = 'en',
): Promise<SectionEntry<S> | undefined> {
  return (await sectionEntries(section, locale)).find((entry) => entry.slug === slug)
}
