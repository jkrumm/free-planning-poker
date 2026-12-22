/**
 * Content in more than one language. A translation sits beside its English file in a folder named by its locale, with the
 * English slug: content/guides/de/decks.md is /de/guides/decks, content/pillar/de/guide.md is /de/guide. English files do
 * not move and English lists never show a translation (lib/entries.ts filters by locale). This module holds the publish
 * switches of each language (data/landing-languages.ts), the address of a page in a language, which pages exist in which
 * language, and the check that a translation still matches its English source. No astro:content here: the sitemap is
 * configured before it exists, and the bun tests load this module.
 */
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { LANDING_LANGUAGES, type LandingLocale } from '../data/landing-languages.ts'
import { readContentIndex, readPillarIndex, splitId, translatedLocales } from './content-index.ts'
import { contentRoot } from './content-root.ts'
import type { Target } from './target.ts'

export { splitId } from './content-index.ts'

export type LandingLanguage = Omit<(typeof LANDING_LANGUAGES)[number], 'data' | 'content'> & {
  data: { draft: boolean }
  content: { draft: boolean }
}

/** The list with the locales of `publish` (comma-separated) published, landing and content. For the fixture builds of `make site` only. */
export function withPublished(publish: string | undefined): LandingLanguage[] {
  const named = new Set(publish?.split(',') ?? [])
  return LANDING_LANGUAGES.map((language) => ({
    ...language,
    data: { draft: language.data.draft && !named.has(language.locale) },
    content: { draft: language.content.draft && !named.has(language.locale) },
  }))
}

export const landingLanguages = withPublished(process.env.FPP_SITE_PUBLISH)

/** The language of a site path: its first segment when that is a locale, else English ('/de/guides/x' is de, '/deck' en). */
export function localeOfPath(pathname: string): LandingLocale {
  const first = pathname.split('/')[1]
  return translatedLocales.find((locale) => locale === first) ?? 'en'
}

/** A site path in its English form: '/de/guides/x' is '/guides/x', '/de' is '/'. */
export function withoutLocale(pathname: string): string {
  const locale = localeOfPath(pathname)
  if (locale === 'en') return pathname
  return pathname.slice(locale.length + 1) || '/'
}

/** The address of an English-form path in a language: ('de', '/guides/x') is '/de/guides/x', ('de', '/') is '/de'. */
export function localePath(locale: LandingLocale, path: string): string {
  if (locale === 'en') return path
  return path === '/' ? `/${locale}` : `/${locale}${path}`
}

function languageOf(locale: LandingLocale, languages: readonly LandingLanguage[]): LandingLanguage {
  const found = languages.find((language) => language.locale === locale)
  if (found === undefined) throw new Error(`no language ${locale}`)
  return found
}

/** Whether every page of a language but the landing page is a draft. English content never is. */
export function contentDraft(
  locale: LandingLocale,
  languages: readonly LandingLanguage[] = landingLanguages,
): boolean {
  return locale !== 'en' && languageOf(locale, languages).content.draft
}

/**
 * The entries of one language among a collection's, each with its slug and locale; every entry of a language whose
 * content is a draft becomes one, and so does the translation of an English draft. An English list never holds a
 * translation: lib/entries.ts reads every section through here.
 */
export function entriesIn<T extends { id: string; data: { draft: boolean } }>(
  entries: readonly T[],
  locale: LandingLocale,
  languages: readonly LandingLanguage[] = landingLanguages,
): (T & { slug: string; locale: LandingLocale })[] {
  const languageDraft = contentDraft(locale, languages)
  const englishDrafts = new Set(entries.flatMap(({ id, data }) => (data.draft ? [id] : [])))
  return entries.flatMap((entry) => {
    const { locale: own, slug } = splitId(entry.id)
    if (own !== locale) return []
    const draft = entry.data.draft || languageDraft || englishDrafts.has(slug)
    return [{ ...entry, slug, locale, data: { ...entry.data, draft } }]
  })
}

/** A page's English-form path ('/guides/decks', '/guide', '/about') to the locales that have the page, each with the page's own draft flag. */
export type PageIndex = ReadonlyMap<string, ReadonlyMap<LandingLocale, { draft: boolean }>>

/** Where readPageIndex looks: the collections, the pillar guide, and the site's src directory for the static pages. */
export type PageRoots = { content: string; pillar: string; src: string }

let builtIndex: PageIndex | undefined

/**
 * Which page exists in which language: every collection entry and the pillar guide by its file, a section's index
 * ('/vs', '/blog') where the language has an entry of that section, '/about', '/contact' and
 * '/self-hosting' in a language when src/strings.pages.<locale>.ts exists, '/analytics' when src/strings.stats.<locale>.ts does, '/imprint' and '/privacy' when
 * src/components/legal/imprint.<locale>.astro and privacy.<locale>.astro do (a component, so a route can leave it out of a production build), and '/' in every language. English has every static page. Read
 * once per build; the tests pass their own roots.
 */
export function readPageIndex(roots?: PageRoots): PageIndex {
  if (roots !== undefined) return pageIndex(roots)
  builtIndex ??= pageIndex(defaultRoots())
  return builtIndex
}

function pageIndex({ content, pillar, src }: PageRoots): PageIndex {
  const index = new Map<string, Map<LandingLocale, { draft: boolean }>>()
  const add = (path: string, locale: LandingLocale, draft = false) => {
    const page = index.get(path) ?? new Map<LandingLocale, { draft: boolean }>()
    page.set(locale, { draft })
    index.set(path, page)
  }
  for (const { locale } of LANDING_LANGUAGES) {
    add('/', locale)
    const english = locale === 'en'
    if (english || existsSync(join(src, `strings.pages.${locale}.ts`)))
      for (const path of ['/about', '/contact', '/self-hosting']) add(path, locale)
    if (english || existsSync(join(src, `strings.stats.${locale}.ts`))) add('/analytics', locale)
    for (const page of ['imprint', 'privacy'])
      if (english || existsSync(join(src, 'components', 'legal', `${page}.${locale}.astro`)))
        add(`/${page}`, locale)
  }
  for (const entry of readPillarIndex(pillar)) add('/guide', entry.locale, entry.data.draft)
  for (const { section, id, locale, data } of readContentIndex(content)) {
    add(`/${section}/${id}`, locale, data.draft)
    // The section's index page: in a language that has an entry of it, and a draft while all of those are. The guides have none.
    if (section === 'guides') continue
    const list = `/${section}`
    add(list, locale, data.draft && (index.get(list)?.get(locale)?.draft ?? true))
  }
  return index
}

// The site's src directory, found from the working directory: apps/site in a build, the repository root in the tests. A
// module URL would name the bundled chunk while Astro renders the pages.
function defaultRoots(): PageRoots {
  for (let dir = process.cwd(); ; dir = dirname(dir)) {
    const src = join(dir, 'apps', 'site', 'src')
    if (existsSync(src))
      return { content: contentRoot, pillar: join(src, 'content', 'pillar'), src }
    if (dirname(dir) === dir) throw new Error('apps/site/src is not above the working directory')
  }
}

/**
 * The locales whose version of the page at `path` (its English form) production publishes, in the order of the list: the
 * landing page '/' follows a language's `data.draft`, every other page its `content.draft` and the page's own draft flag.
 */
export function publishedLocales(
  path: string,
  index: PageIndex,
  languages: readonly LandingLanguage[] = landingLanguages,
): LandingLocale[] {
  const page = index.get(path)
  return languages
    .filter((language) => {
      const version = page?.get(language.locale)
      if (version === undefined) return false
      return path === '/' ? !language.data.draft : !language.content.draft && !version.draft
    })
    .map((language) => language.locale)
}

/**
 * The locales whose version of the page at `path` (its English form) this build has, in the order of the list: beta
 * builds drafts, so every version that exists; production only the published ones.
 */
export function shownLocales(
  path: string,
  target: Target,
  index: PageIndex = readPageIndex(),
  languages: readonly LandingLanguage[] = landingLanguages,
): LandingLocale[] {
  if (target !== 'beta') return publishedLocales(path, index, languages)
  const page = index.get(path)
  return languages
    .filter((language) => page?.has(language.locale))
    .map((language) => language.locale)
}

/**
 * The address a page in `locale` links for `href`: the page in that language when it exists there and this build shows
 * it (beta builds drafts, production only published pages), else the English href. Anything that is not a site page (the
 * room, the API, another origin, an anchor) comes back unchanged; a query or fragment is kept.
 */
export function localizedHref(
  locale: LandingLocale,
  href: string,
  target: Target,
  index?: PageIndex,
  languages: readonly LandingLanguage[] = landingLanguages,
): string {
  if (locale === 'en' || !href.startsWith('/') || href.startsWith('//')) return href
  const cut = href.search(/[?#]/)
  const path = cut === -1 ? href : href.slice(0, cut)
  const rest = cut === -1 ? '' : href.slice(cut)
  const shown = shownLocales(path, target, index, languages).includes(locale)
  return shown ? localePath(locale, path) + rest : href
}

/** A collection entry as the loader parses it: frontmatter as data, the Markdown body. */
export type ParsedEntry = { data: Record<string, unknown>; body?: string }

// What a translation keeps from its English source as it is: the links between entries, the pictures, the order and, for a
// comparison, the tool and the day it was checked.
const sharedFields = ['guide', 'related', 'figure', 'order', 'feature', 'tool', 'checked'] as const
const factFields = ['source', 'read', 'ahead', 'column', 'difference'] as const

/**
 * Where a translation has drifted from its English entry: empty when it has the same `published` date, the same
 * frontmatter keys (`draft` and `heading` aside, and a `term` the English entry lacks: each language names its page for its own search words), the same shared fields, every https URL, every stage and figure marker and every `{{figure}}` of the English body, and for a
 * comparison the same facts by source, read date, verdict and column. One line per problem.
 */
export function driftProblems(english: ParsedEntry, translated: ParsedEntry): string[] {
  const problems: string[] = []
  const differs = (field: string, ours: unknown, theirs: unknown) => {
    if (JSON.stringify(ours) !== JSON.stringify(theirs))
      problems.push(
        `${field} is ${JSON.stringify(theirs)}, the English entry's is ${JSON.stringify(ours)}`,
      )
  }
  // A translation writes no draft line: its language's content.draft is the switch. It may name a glossary `term`
  // of its own, where its title is the question people search and the English title is the term itself.
  const keys = (data: Record<string, unknown>) =>
    Object.keys(data)
      .filter(
        (key) => key !== 'draft' && key !== 'heading' && (key !== 'term' || 'term' in english.data),
      )
      .toSorted()
  differs('published', english.data.published, translated.data.published)
  differs('the frontmatter keys', keys(english.data), keys(translated.data))
  for (const field of sharedFields) differs(field, english.data[field], translated.data[field])
  const englishFacts = factsOf(english)
  const translatedFacts = factsOf(translated)
  differs('the number of facts', englishFacts.length, translatedFacts.length)
  englishFacts.forEach((fact, at) => {
    for (const field of factFields)
      differs(`facts[${at}].${field}`, fact[field], translatedFacts[at]?.[field])
  })
  const body = translated.body ?? ''
  for (const url of urlsOf(english.body ?? ''))
    if (!urlsOf(body).includes(url)) problems.push(`the body lacks ${url}`)
  for (const marker of markersOf(english.body ?? ''))
    if (!markersOf(body).includes(marker)) problems.push(`the body lacks ${marker}`)
  return problems
}

function factsOf(entry: ParsedEntry): Record<string, unknown>[] {
  return Array.isArray(entry.data.facts) ? (entry.data.facts as Record<string, unknown>[]) : []
}

const urlsOf = (body: string) =>
  [...body.matchAll(/https:\/\/[^\s)<>"'\]]+/g)].map((match) => match[0].replace(/[.,;:!?]+$/, ''))

const markersOf = (body: string): string[] =>
  body.match(/<!--\s*(?:figure|stage):[\w-]+\s*-->|\{\{[\w-]+\}\}/g) ?? []
