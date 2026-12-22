/**
 * The SEO rules of an indexable page (docs/v9/research/r29-site-seo-2026.md, section 15), as pure functions over the facts
 * parsed from a built page: each returns what is wrong, and an empty list is a pass. seo-audit.site.test.ts runs them over
 * every page of the five builds, seo.test.ts against planted faults.
 */
import { LANDING_LANGUAGES } from '../src/data/landing-languages.ts'
import { canonicalPath } from '../src/lib/canonical.ts'
import { localePath, withoutLocale } from '../src/lib/translations.ts'
import {
  canonicalOf,
  metaOf,
  prefixOf,
  propertyOf,
  textOf,
  titleOf,
  visibleText,
} from './output.ts'
import { jsonLdBlocks, typesOf } from './schema.ts'

const origin = 'https://free-planning-poker.com'

// The extremes of the built English site on 2026-12-16 (descriptions: /analytics 40, a draft comparison 182), so a
// translation is held to what English does. Google shows about 60 and 155; tightening English is a content call.
export const titleLimits = { min: 10, max: 90 }
export const descriptionLimits = { min: 40, max: 182 }

/** Length as a search result shows it: a CJK character or full-width sign takes the room of two. */
export function units(text: string): number {
  const wide =
    /[\u1100-\u115f\u2e80-\u9fff\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6\u{20000}-\u{3fffd}]/u
  return Array.from(text).reduce((sum, char) => sum + (wide.test(char) ? 2 : 1), 0)
}

export type Alternate = { hreflang: string; href: string }

export type PageFacts = {
  /** The built file, as a path in the output: 'de/guides/decks.html'. */
  file: string
  title: string
  description: string
  ogTitle: string | undefined
  ogDescription: string | undefined
  lang: string | undefined
  canonical: string | undefined
  ogLocale: string | undefined
  ogLocaleAlternates: string[]
  noindex: boolean
  alternates: Alternate[]
  jsonLd: ReturnType<typeof jsonLdBlocks>
  /** The text a visitor reads, white space collapsed. */
  visible: string
  /** The names of the breadcrumb the page prints, if it prints one (basalt-ui's SiteArticle). */
  breadcrumb: string[] | undefined
}

const squash = (text: string) => text.replace(/\s+/g, ' ').trim()

export function pageFacts(file: string, html: string): PageFacts {
  const crumbs = /<nav\b[^>]*data-slot="article-breadcrumb"[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1]
  return {
    file,
    title: titleOf(html) ?? '',
    description: metaOf(html, 'description') ?? '',
    ogTitle: propertyOf(html, 'og:title'),
    ogDescription: propertyOf(html, 'og:description'),
    lang: /<html\b[^>]*\slang="([^"]*)"/.exec(html)?.[1],
    canonical: canonicalOf(html),
    ogLocale: propertyOf(html, 'og:locale'),
    ogLocaleAlternates: [
      ...html.matchAll(/<meta property="og:locale:alternate" content="([^"]*)"/g),
    ].map((match) => match[1] ?? ''),
    noindex: metaOf(html, 'robots')?.includes('noindex') === true,
    alternates: [...html.matchAll(/<link rel="alternate" hreflang="([^"]*)" href="([^"]*)"/g)].map(
      (match) => ({ hreflang: match[1] ?? '', href: match[2] ?? '' }),
    ),
    jsonLd: jsonLdBlocks(html),
    visible: squash(visibleText(html)),
    breadcrumb:
      crumbs === undefined
        ? undefined
        : [...crumbs.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)].map((match) => textOf(match[1] ?? '')),
  }
}

/** The address a built file is served at: index.html is '/', de.html is '/de'. */
export const urlOf = (file: string) => origin + canonicalPath(`/${file}`)

/** The English-form path of a file, which names its kind: 'de/guides/x.html' is '/guides/x', 'de.html' is '/'. */
export const kindOf = (file: string) => withoutLocale(canonicalPath(`/${file}`))

function languageOf(file: string) {
  const locale = prefixOf(file) ?? 'en'
  const found = LANDING_LANGUAGES.find((language) => language.locale === locale)
  if (found === undefined) throw new Error(`${file}: no language ${locale}`)
  return found
}

function lengthProblems(
  name: string,
  text: string,
  { min, max }: { min: number; max: number },
): string[] {
  const length = units(text)
  return length < min || length > max ? [`${name} is ${length} units, not ${min} to ${max}`] : []
}

/** The product's name as a title writes it, the domain form included. */
const productName = /free[ -]planning[ -]poker/gi

/** The landing page is the product's own page; a comparison names it as one of its two subjects ("Free Planning Poker vs X"). */
const mayBeginWithName = /^\/(?:vs\/[^/]+)?$/

function nameProblems(page: PageFacts): string[] {
  const found = [...page.title.matchAll(productName)]
  if (found.length > 1) return [`title names the product ${found.length} times`]
  return found[0]?.index === 0 && !mayBeginWithName.test(kindOf(page.file))
    ? ["title begins with the product's name, not with the page's subject"]
    : []
}

export function titleProblems(page: PageFacts): string[] {
  const problems = [...lengthProblems('title', page.title, titleLimits), ...nameProblems(page)]
  if (page.ogTitle !== page.title) problems.push('og:title is not the title')
  return problems
}

export function descriptionProblems(page: PageFacts): string[] {
  const problems = lengthProblems('description', page.description, descriptionLimits)
  if (page.ogDescription !== page.description)
    problems.push('og:description is not the description')
  return problems
}

/** The page's own address and language: never another language's. */
export function canonicalProblems(page: PageFacts): string[] {
  const language = languageOf(page.file)
  const problems: string[] = []
  if (page.canonical !== urlOf(page.file))
    problems.push(`canonical is ${page.canonical}, not ${urlOf(page.file)}`)
  if (page.lang !== language.tag) problems.push(`html lang is ${page.lang}, not ${language.tag}`)
  if (page.ogLocale !== language.ogLocale)
    problems.push(`og:locale is ${page.ogLocale}, not ${language.ogLocale}`)
  return problems
}

const listed = (alternates: Alternate[]) =>
  alternates.map(({ hreflang, href }) => `${hreflang} ${href}`).toSorted()

const same = (left: string[], right: string[]) => JSON.stringify(left) === JSON.stringify(right)

/** `pages` holds every page of the same build by its address. */
export function hreflangProblems(page: PageFacts, pages: ReadonlyMap<string, PageFacts>): string[] {
  const { alternates, file } = page
  const own = languageOf(file).tag
  const others = alternates.filter(
    (alternate) => alternate.hreflang !== 'x-default' && alternate.hreflang !== own,
  )
  const problems: string[] = []
  const ogLocales = others.map(
    (alternate) =>
      LANDING_LANGUAGES.find((language) => language.tag === alternate.hreflang)?.ogLocale ?? '',
  )
  if (!same(page.ogLocaleAlternates.toSorted(), ogLocales.toSorted()))
    problems.push(
      `og:locale:alternate is [${page.ogLocaleAlternates.join()}], hreflang names [${ogLocales.join()}]`,
    )
  if (alternates.length === 0) return problems
  if (page.noindex) problems.push('a noindex page carries hreflang')

  const tags = alternates.map((alternate) => alternate.hreflang)
  const known: string[] = [...LANDING_LANGUAGES.map((language) => language.tag), 'x-default']
  for (const tag of tags) if (!known.includes(tag)) problems.push(`hreflang ${tag} is no language`)
  if (new Set(tags).size !== tags.length) problems.push('a hreflang is listed twice')
  const hrefOf = (tag: string) => alternates.find((alternate) => alternate.hreflang === tag)?.href
  if (hrefOf(own) !== urlOf(file)) problems.push(`hreflang ${own} is not the page itself`)
  const english = origin + localePath('en', kindOf(file))
  if (hrefOf('en') !== english) problems.push(`hreflang en is not the English page ${english}`)
  if (hrefOf('x-default') !== english) problems.push(`x-default is not the English page ${english}`)
  for (const { href } of alternates) {
    const other = pages.get(href)
    if (other === undefined) problems.push(`hreflang names ${href}, which is no page of the build`)
    else if (!same(listed(other.alternates), listed(alternates)))
      problems.push(`${href} names another hreflang set`)
  }
  return problems
}

const articleKinds = /^\/(?:guide|analytics|data|(?:guides|glossary|vs|blog|docs)\/[^/]+)$/

/** The block types a page of its kind carries, each exactly once. */
function expectedTypes(page: PageFacts): string[] {
  const kind = kindOf(page.file)
  const expected = ['Organization', 'WebSite']
  if (kind === '/') expected.push('SoftwareApplication')
  if (articleKinds.test(kind)) expected.push('Article')
  if (/^\/glossary\/[^/]+$/.test(kind)) expected.push('DefinedTerm')
  if (kind === '/glossary') expected.push('DefinedTermSet')
  if (kind === '/about') expected.push('ProfilePage')
  // A page kept out of every index has no trail, and the home page is the top of every trail.
  if (!page.noindex && kind !== '/') expected.push('BreadcrumbList')
  return expected
}

export function jsonLdProblems(page: PageFacts): string[] {
  const types = typesOf(page.jsonLd)
  const kind = kindOf(page.file)
  const problems = expectedTypes(page)
    .filter((type) => types.filter((found) => found === type).length !== 1)
    .map((type) => `not exactly one ${type}`)
  if (kind !== '/' && types.includes('SoftwareApplication'))
    problems.push('SoftwareApplication off the landing page')
  if (page.noindex && types.includes('BreadcrumbList'))
    problems.push('BreadcrumbList on a noindex page')
  const { tag } = languageOf(page.file)
  for (const block of page.jsonLd) {
    if (block['@type'] === 'Article') {
      if (tag !== 'en' && block.inLanguage !== tag)
        problems.push(`Article inLanguage is ${String(block.inLanguage)}, not ${tag}`)
      if (!(Date.parse(String(block.dateModified)) >= Date.parse(String(block.datePublished))))
        problems.push('Article dateModified is before datePublished, or one is no date')
    }
    if (block['@type'] === 'BreadcrumbList' && page.breadcrumb !== undefined) {
      const names = (block.itemListElement as { name: string }[]).map((item) => item.name)
      if (!same(names, page.breadcrumb))
        problems.push(
          `BreadcrumbList names [${names.join()}] are not the breadcrumb [${page.breadcrumb.join()}]`,
        )
    }
    if (block['@type'] === 'FAQPage')
      for (const { name } of block.mainEntity as { name: string }[])
        if (!page.visible.includes(squash(name)))
          problems.push(`FAQPage: the question "${name}" is not on the page`)
  }
  return problems
}

export type SitemapUrl = { loc: string; lastmod: string | undefined; alternates: Alternate[] }

export function sitemapUrls(xml: string): SitemapUrl[] {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((block) => {
    const body = block[1] ?? ''
    return {
      loc: /<loc>([^<]+)<\/loc>/.exec(body)?.[1] ?? '',
      lastmod: /<lastmod>([^<]+)<\/lastmod>/.exec(body)?.[1],
      alternates: [...body.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((match) => ({
        hreflang: match[1] ?? '',
        href: match[2] ?? '',
      })),
    }
  })
}

/** The page no sitemap lists: the 404 page. */
const unlisted = (file: string) => file === '404.html'

export type SitemapBuild = {
  /** Beta lists its drafts (src/lib/sitemap.ts): its host is noindex as a whole, so only there may a listed page be. */
  beta: boolean
  /** Each language's publish switches in this build. */
  languages: readonly { locale: string; data: { draft: boolean }; content: { draft: boolean } }[]
  /** The day (YYYY-MM-DD) of each dated page, by address: its frontmatter `updated`, else `published`. */
  days: ReadonlyMap<string, string>
}

export function sitemapProblems(
  urls: SitemapUrl[],
  pages: ReadonlyMap<string, PageFacts>,
  build: SitemapBuild,
): string[] {
  const problems: string[] = []
  for (const { loc, lastmod, alternates } of urls) {
    const page = pages.get(loc)
    if (page === undefined) {
      problems.push(`${loc}: listed, but no page of the build`)
      continue
    }
    if (unlisted(page.file) || (page.noindex && !build.beta))
      problems.push(`${loc}: listed, but not indexable`)
    if (!same(listed(alternates), listed(page.alternates)))
      problems.push(`${loc}: the alternates are not the page's hreflang set`)
    const day = build.days.get(loc)
    if (lastmod?.slice(0, 10) !== day)
      problems.push(
        `${loc}: lastmod is ${lastmod ?? 'absent'}, the content's day is ${day ?? 'none'}`,
      )
    const prefix = prefixOf(page.file)
    const language = build.languages.find((entry) => entry.locale === prefix)
    const draft = kindOf(page.file) === '/' ? language?.data.draft : language?.content.draft
    if (!build.beta && draft === true)
      problems.push(`${loc}: the prefix of a language that is a draft`)
  }
  const locs = new Set(urls.map((url) => url.loc))
  for (const page of pages.values())
    if (!page.noindex && !unlisted(page.file) && !locs.has(page.canonical ?? ''))
      problems.push(`${urlOf(page.file)}: indexable, but not listed`)
  return problems
}
