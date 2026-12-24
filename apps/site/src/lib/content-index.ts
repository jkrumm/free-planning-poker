import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { LANDING_LANGUAGES, type LandingLocale } from '../data/landing-languages.ts'
import { parseChangelog } from './changelog.ts'
import { contentRoot, pillarRoot } from './content-root.ts'
import { parseFrontmatter } from './frontmatter.ts'
import { type Section, sections } from './sections.ts'

/**
 * An entry's address and the frontmatter that decides its draft state and dates. `id` is the slug, without the locale
 * folder of a translation: guides/de/decks.md is `{ locale: 'de', id: 'decks' }`.
 */
export type IndexedEntry = {
  section: Section
  locale: LandingLocale
  id: string
  data: { draft: boolean; published: Date; updated: Date | undefined }
}

/** A pillar guide file: content/pillar/guide.md in English, content/pillar/<locale>/guide.md in a translation. */
export type PillarFile = { locale: LandingLocale; data: { draft: boolean; date: Date } }

/** Every locale but English: the ones a translation's folder and a translated address start with. */
export const translatedLocales = LANDING_LANGUAGES.map((language) => language.locale).filter(
  (locale) => locale !== 'en',
)

/** A collection id's locale and slug: 'de/decks' is a German translation of 'decks'; an English id has no locale folder. */
export function splitId(id: string): { locale: LandingLocale; slug: string } {
  const slash = id.indexOf('/')
  const first = slash === -1 ? undefined : id.slice(0, slash)
  const locale = translatedLocales.find((code) => code === first)
  return locale === undefined ? { locale: 'en', slug: id } : { locale, slug: id.slice(slash + 1) }
}

/**
 * Every entry file of every collection, read from its frontmatter. The sitemap is configured when the build starts,
 * before astro:content exists, so it reads the files the loader reads (the pattern of content.config.ts). Pages read
 * the collections through sectionEntries. The translation of an English draft is a draft too.
 */
export function readContentIndex(root: string = contentRoot): IndexedEntry[] {
  const entries = sections.flatMap((section) => {
    const dir = join(root, section)
    if (!existsSync(dir)) return []
    return entryFiles(dir).map((rel) => indexed(section, dir, rel))
  })
  const address = ({ section, id }: IndexedEntry) => `${section}/${id}`
  const drafts = new Set(
    entries.filter((entry) => entry.locale === 'en' && entry.data.draft).map(address),
  )
  return entries.map((entry) =>
    drafts.has(address(entry)) ? { ...entry, data: { ...entry.data, draft: true } } : entry,
  )
}

/** The date the sitemap entry of a one-entry collection (the pillar, /data) carries: updated, else published. */
export function readEntryDate(file: string = join(pillarRoot, 'guide.md')): Date {
  return entryDate(parseFrontmatter(readFileSync(file, 'utf8')).fields, file)
}

/** The day of the newest release in the changelog, whose headings carry it. */
export function readReleaseDate(
  file: string = fileURLToPath(new URL('../../../../CHANGELOG.md', import.meta.url)),
): Date {
  const release = parseChangelog(readFileSync(file, 'utf8'))[0]
  if (release === undefined) throw new Error(`${file}: no release`)
  return new Date(release.date)
}

/** The pillar guide in each language that has a file, with its draft flag and its sitemap date. */
export function readPillarIndex(root: string = pillarRoot): PillarFile[] {
  const files = LANDING_LANGUAGES.flatMap(({ locale }) => {
    const file = locale === 'en' ? join(root, 'guide.md') : join(root, locale, 'guide.md')
    if (!existsSync(file)) return []
    const { fields } = parseFrontmatter(readFileSync(file, 'utf8'))
    return [{ locale, data: { draft: fields.draft === 'true', date: entryDate(fields, file) } }]
  })
  // As with the sections: the translation of an English draft is a draft too.
  if (!files.some((file) => file.locale === 'en' && file.data.draft)) return files
  return files.map((file) => ({ ...file, data: { ...file.data, draft: true } }))
}

function entryDate(fields: Record<string, string>, file: string): Date {
  const date = fields.updated ?? fields.published
  if (date === undefined) throw new Error(`${file}: no published date`)
  return new Date(date)
}

// The glob loader's pattern: Markdown or MDX, the file name not starting with an underscore.
function entryFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((rel) =>
    /(^|\/)[^_/][^/]*\.mdx?$/.test(rel.split(sep).join('/')),
  )
}

function indexed(section: Section, dir: string, rel: string): IndexedEntry {
  const file = join(dir, rel)
  const { fields } = parseFrontmatter(readFileSync(file, 'utf8'))
  if (fields.published === undefined) throw new Error(`${file}: no published date`)
  // The loader slugifies ids: a name that is not already a slug would get another id in the pages than here, and the
  // draft filter would miss it. Fail the build instead.
  const id = rel
    .replace(/\.mdx?$/, '')
    .split(sep)
    .join('/')
  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(id))
    throw new Error(`${file}: the file name must be a lowercase slug`)
  const { locale, slug } = splitId(id)
  return {
    section,
    locale,
    id: slug,
    data: {
      draft: fields.draft === 'true',
      published: new Date(fields.published),
      updated: fields.updated === undefined ? undefined : new Date(fields.updated),
    },
  }
}
