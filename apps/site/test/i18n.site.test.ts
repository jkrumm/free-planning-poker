import { describe, expect, test } from 'bun:test'
import config from '../astro.config.ts'
import { LANDING_LANGUAGES } from '../src/data/landing-languages.ts'
import { landingStrings } from '../src/strings.landing.ts'
import { jsonLdBlocks, schemaProblems } from './schema.ts'
import {
  canonicalOf,
  listFiles,
  metaOf,
  outputRoot,
  propertyOf,
  readText,
  visibleText,
  type Output,
} from './output.ts'

test('locale routing is explicit and has no fallback', () => {
  expect(JSON.stringify(config.i18n?.locales)).toBe(
    JSON.stringify(LANDING_LANGUAGES.map((language): string => language.locale)),
  )
  expect(config.i18n?.defaultLocale).toBe('en')
  expect(config.i18n?.routing).toEqual({
    prefixDefaultLocale: false,
    redirectToDefaultLocale: false,
  })
  expect(config.i18n !== undefined && 'fallback' in config.i18n).toBe(false)
})

test('URLs are files without a trailing slash', () => {
  expect(config.trailingSlash).toBe('never')
  expect(config.build?.format).toBe('file')
  expect(config.site).toBe('https://free-planning-poker.com')
})

const origin = 'https://free-planning-poker.com'
const translations = LANDING_LANGUAGES.filter((language) => language.locale !== 'en')

const alternatesIn = (html: string) =>
  [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((match) => [
    match[1],
    match[2],
  ])

async function pages(output: Output) {
  const root = outputRoot(output)
  const files = (await listFiles(root)).filter((file) => file.endsWith('.html'))
  return Promise.all(files.map(async (file) => ({ file, html: await readText(root, file) })))
}

/** Every url of a sitemap with its alternates. */
async function sitemapUrls(output: Output) {
  const xml = await readText(outputRoot(output), 'sitemap-0.xml')
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((block) => ({
    loc: /<loc>([^<]+)<\/loc>/.exec(block[1] ?? '')?.[1] ?? '',
    links: [...(block[1] ?? '').matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((match) => [
      match[1],
      match[2],
    ]),
  }))
}

// Every language is published (row la-open): production holds what beta holds.
describe('production, every translation published', () => {
  const prefixed = (files: string[], locale: string) =>
    files
      .filter((file) => file.endsWith('.html'))
      .filter((file) => file === `${locale}.html` || file.startsWith(`${locale}/`))
      .toSorted()

  test.each(translations)(
    'holds every page of $tag, none noindex, all in the sitemap',
    async (language) => {
      const built = prefixed(await listFiles(outputRoot('production')), language.locale)
      expect(built).toEqual(prefixed(await listFiles(outputRoot('beta')), language.locale))
      expect(built.length).toBeGreaterThan(20)
      const listed = new Set((await sitemapUrls('production')).map((url) => url.loc))
      for (const file of built) {
        const html = await readText(outputRoot('production'), file)
        expect(metaOf(html, 'robots'), file).toBe('index, follow')
        expect(listed, file).toContain(`${origin}/${file.replace(/\.html$/, '')}`)
      }
    },
  )

  test('llms.txt lists the landing page of every language', async () => {
    const text = await readText(outputRoot('production'), 'llms.txt')
    for (const { path, name } of translations)
      expect(text).toContain(`- [${name}](${origin}${path}): `)
  })
})

// The draft rule, on the fixture build that holds all but German back.
describe('production, where a language is a draft', () => {
  const draft = translations.filter((language) => language.locale !== 'de')

  test('no file under its prefix, and no page or sitemap line names it', async () => {
    const files = await listFiles(outputRoot('fixture-production'))
    const urls = await sitemapUrls('fixture-production')
    const hreflangs = urls.flatMap((url) => url.links.map(([hreflang]) => hreflang))
    const prefixes = draft.map((language) => language.locale).join('|')
    const linked = new RegExp(`href="(?:https://free-planning-poker\\.com)?/(?:${prefixes})["/#]`)
    for (const { locale, tag } of draft) {
      expect(
        files.filter((file) => file === `${locale}.html` || file.startsWith(`${locale}/`)),
      ).toEqual([])
      expect(hreflangs).not.toContain(tag)
    }
    expect(urls.filter((url) => linked.test(`href="${url.loc}"`))).toEqual([])
    for (const { file, html } of await pages('fixture-production')) {
      expect(html, file).not.toMatch(linked)
      for (const { tag, ogLocale } of draft) {
        expect(html, file).not.toContain(`hreflang="${tag}"`)
        expect(html, file).not.toContain(`og:locale:alternate" content="${ogLocale}"`)
      }
    }
  })
})

describe('a build with German published', () => {
  // The pages published in both languages: each names both and x-default; no other page names any. The static pages are the ones German has words for (src/strings.pages.de.ts) and its two legal pages (src/components/legal).
  const paired = [
    '',
    // The pillar guide is the real one in every build, the fixture builds included (lib/content-root.ts).
    'guide',
    'guides/published-guide',
    'blog',
    'blog/published-post',
    'docs',
    'about',
    'analytics',
    'contact',
    'self-hosting',
    'imprint',
    'privacy',
  ]
  const setOf = (page: string) => [
    ['en', `${origin}/${page}`],
    ['de', `${origin}/de${page === '' ? '' : `/${page}`}`],
    ['x-default', `${origin}/${page}`],
  ]
  const fileOf = (page: string, locale: 'en' | 'de') =>
    page === ''
      ? locale === 'en'
        ? 'index.html'
        : 'de.html'
      : `${locale === 'en' ? '' : 'de/'}${page}.html`
  const expected = new Map(
    paired.flatMap((page) =>
      (['en', 'de'] as const).map((locale) => [fileOf(page, locale), setOf(page)] as const),
    ),
  )

  test('the versions name each other and x-default; no other page names any', async () => {
    for (const { file, html } of await pages('fixture-production'))
      expect(alternatesIn(html), file).toEqual(expected.get(file) ?? [])
  })

  test('og:locale:alternate names the other published versions, as hreflang does', async () => {
    for (const { file, html } of await pages('fixture-production')) {
      const own = /<html lang="([^"]+)"/.exec(html)?.[1]
      const others = alternatesIn(html)
        .map(([hreflang]) => hreflang)
        .filter((hreflang) => hreflang !== 'x-default' && hreflang !== own)
      const ogLocales = [
        ...html.matchAll(/<meta property="og:locale:alternate" content="([^"]+)"/g),
      ].map((match) => match[1])
      expect(ogLocales, file).toEqual(
        others.map(
          (hreflang) => LANDING_LANGUAGES.find((language) => language.tag === hreflang)?.ogLocale,
        ),
      )
    }
  })

  test('the sitemap lists the pages of both languages with the alternates they name, and no draft', async () => {
    const urls = await sitemapUrls('fixture-production')
    const withLinks = urls.filter((url) => url.links.length > 0)
    const loc = (page: string, prefix: string) =>
      `${origin}${prefix}${page === '' ? (prefix === '' ? '/' : '') : `/${page}`}`
    expect(withLinks.map((url) => url.loc).toSorted((a, b) => a.localeCompare(b))).toEqual(
      paired
        .flatMap((page) => [loc(page, ''), loc(page, '/de')])
        .toSorted((a, b) => a.localeCompare(b)),
    )
    for (const url of withLinks) {
      const page = url.loc
        .replace(origin, '')
        .replace(/^\/de(?=\/|$)/, '')
        .replace(/^\//, '')
      expect(url.links, url.loc).toEqual(setOf(page))
    }
    for (const page of [
      'de/guides/published-guide',
      'de/glossary/published-term',
      'de/docs/published-doc',
    ])
      expect(urls.map((url) => url.loc)).toContain(`${origin}/${page}`)
    expect(urls.filter((url) => /\/(?:es|fr|zh|pt-br)$/.test(url.loc))).toEqual([])
  })

  test("the header's menu lists the published versions of a page and marks its own", async () => {
    const html = await readText(outputRoot('fixture-production'), 'de/guide.html')
    const header = /<header[\s\S]*?<\/header>/.exec(html)?.[0] ?? ''
    // Each row names its language (lang, hreflang), in whatever order React writes the attributes.
    const rows = [...header.matchAll(/<a\b([^>]*\shrefLang="[^"]*"[^>]*)><span/g)].map(
      ([, tag = '']) => ({
        href: /\shref="([^"]+)"/.exec(tag)?.[1],
        current: tag.includes(' aria-current="page"'),
      }),
    )
    // Once in the bar's panel and once in the phone menu.
    const listed = rows.map((row) => [row.href, row.current])
    const expected = [
      ['/guide', false],
      ['/de/guide', true],
    ]
    expect(listed).toEqual([...expected, ...expected])
  })

  test('both pages list the published languages, and no page links a draft', async () => {
    for (const file of ['index.html', 'de.html']) {
      const html = await readText(outputRoot('fixture-production'), file)
      const nav = /<nav[^>]*data-languages[^>]*>([\s\S]*?)<\/nav>/.exec(html)?.[1] ?? ''
      expect([...nav.matchAll(/href="([^"]+)"/g)].map((match) => match[1])).toEqual(['/', '/de'])
    }
    const german = await readText(outputRoot('fixture-production'), 'de.html')
    expect(metaOf(german, 'robots')).toBe('index, follow')
    expect(await listFiles(outputRoot('fixture-production'))).not.toContain('fr.html')
  })
})

describe.each(translations)('the landing page in $tag', (language) => {
  const words = landingStrings[language.locale].landing
  const read = () => readText(outputRoot('production'), `${language.locale}.html`)

  test('is indexable at its own address, in its own language, naming all six', async () => {
    const html = await read()
    expect(html).toContain(`<html lang="${language.tag}"`)
    expect(canonicalOf(html)).toBe(`${origin}${language.path}`)
    expect(propertyOf(html, 'og:locale')).toBe(language.ogLocale)
    expect(alternatesIn(html)).toEqual([
      ...LANDING_LANGUAGES.map(({ tag, path }) => [tag, `${origin}${path}`]),
      ['x-default', `${origin}/`],
    ])
    expect(visibleText(html)).not.toContain(landingStrings[language.locale].chrome.draftLine)
  })

  test('holds valid structured data in its language', async () => {
    const html = await read()
    expect(schemaProblems(html)).toEqual([])
    const blocks = jsonLdBlocks(html)
    expect(
      blocks.map((block) => String(block['@type'])).toSorted((a, b) => a.localeCompare(b)),
    ).toEqual(['Organization', 'SoftwareApplication', 'WebSite'])
    for (const block of blocks) expect(block.description).toBe(words.description)
  })
})

test('every translation fills the English words, and none repeats an English sentence', () => {
  const sentences = (value: unknown): string[] =>
    typeof value === 'string' ? [value] : Object.values(value as object).flatMap(sentences)
  const english = sentences(landingStrings.en.landing)
  for (const { locale } of translations) {
    const translated = sentences(landingStrings[locale].landing)
    expect(translated, locale).toHaveLength(english.length)
    expect(
      translated.filter((text) => text.trim() === ''),
      locale,
    ).toEqual([])
    expect(
      // A typed deck is the room's notation, not English: the same in every language.
      translated.filter(
        (text) => text.split(' ').length > 3 && /\p{L}/u.test(text) && english.includes(text),
      ),
      locale,
    ).toEqual([])
  }
})
