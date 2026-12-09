import { getCollection, getEntry } from 'astro:content'
import { visibleEntries } from './drafts.ts'
import type { DocsData, EntryData, GlossaryData, PillarData, VsData } from './entry-schema.ts'
import type { Section } from './sections.ts'
import { target } from './target.ts'

export { sections } from './sections.ts'
export type { Section } from './sections.ts'

type SectionData = {
  guides: EntryData
  glossary: GlossaryData
  vs: VsData
  blog: EntryData
  docs: DocsData
}

export type SectionEntry<S extends Section> = { id: string; body?: string; data: SectionData[S] }

/** The entries of a section that this build shows, newest first. The only reader of the collections. */
export async function sectionEntries<S extends Section>(section: S): Promise<SectionEntry<S>[]> {
  // getCollection's name is a union here, so its entry type is too; every section's schema extends entrySchema.
  const all = (await getCollection(section)) as unknown as SectionEntry<S>[]
  return visibleEntries(all, target).toSorted(
    (a, b) => b.data.published.getTime() - a.data.published.getTime(),
  )
}

let shown: Promise<{ blog: boolean; docs: boolean; vs: boolean }> | undefined

/**
 * Which of the sections that have a page of their own this build shows: the header and the footer link a page only while
 * it exists. Read once per build, not once per page (an empty collection warns on every read).
 */
export function shownSections(): Promise<{ blog: boolean; docs: boolean; vs: boolean }> {
  shown ??= Promise.all([
    sectionEntries('blog'),
    sectionEntries('docs'),
    sectionEntries('vs'),
  ]).then(([blog, docs, vs]) => ({
    blog: blog.length > 0,
    docs: docs.length > 0,
    vs: vs.length > 0,
  }))
  return shown
}

/** The pillar guide at /guide: published, and the same in every build. */
export async function pillarEntry(): Promise<{ id: string; body?: string; data: PillarData }> {
  const entry = await getEntry('pillar', 'guide')
  if (!entry) throw new Error('src/content/pillar/guide.md is missing')
  return entry as unknown as { id: string; body?: string; data: PillarData }
}

/** The yearly figures page at /data, if this build shows it: while it is a draft, only beta does. */
export async function reportEntry(): Promise<SectionEntry<'blog'> | undefined> {
  const entry = await getEntry('report', 'data')
  if (!entry) throw new Error('src/content/report/data.md is missing')
  return visibleEntries([entry as unknown as SectionEntry<'blog'>], target)[0]
}

/** One entry of a section if this build shows it. A link from one page to another entry goes through here. */
export async function visibleEntry<S extends Section>(
  section: S,
  id: string,
): Promise<SectionEntry<S> | undefined> {
  return (await sectionEntries(section)).find((entry) => entry.id === id)
}
