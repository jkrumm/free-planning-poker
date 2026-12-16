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
const translatedFile = /^(?:og\/)?(?:de|es|fr|zh|pt-br)(?:\/|\.html$|\.png$)/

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

describe('production, where every translation is a draft', () => {
  test('no file under a language prefix', async () => {
    const files = await listFiles(outputRoot('production'))
    expect(files.filter((file) => translatedFile.test(file))).toEqual([])
  })

  test('no page names or links another language, and neither does the sitemap', async () => {
    for (const { file, html } of await pages('production')) {
      expect(html, file).not.toContain('hreflang')
      expect(html.includes('og:locale:alternate'), file).toBe(false)
      expect(html, file).not.toMatch(
        /href="(?:https:\/\/free-planning-poker\.com)?\/(?:de|es|fr|zh|pt-br)["/#]/,
      )
    }
    const urls = await sitemapUrls('production')
    expect(urls.flatMap((url) => url.links)).toEqual([])
    expect(urls.filter((url) => /\/(?:de|es|fr|zh|pt-br)$/.test(url.loc))).toEqual([])
  })
})

describe('a build with German published', () => {
  const set = [
    ['en', `${origin}/`],
    ['de', `${origin}/de`],
    ['x-default', `${origin}/`],
  ]
  // The static pages German has words for (src/strings.pages.de.ts) name their two versions as the landing page does.
  const staticPages = ['about', 'contact', 'self-hosting']
  const setOfStatic = (page: string) => [
    ['en', `${origin}/${page}`],
    ['de', `${origin}/de/${page}`],
    ['x-default', `${origin}/${page}`],
  ]
  const expectedAlternates = (file: string) => {
    if (['index.html', 'de.html'].includes(file)) return set
    const page = staticPages.find((name) => [`${name}.html`, `de/${name}.html`].includes(file))
    return page === undefined ? [] : setOfStatic(page)
  }

  test('the versions of a page name each other and x-default; no other page names any', async () => {
    for (const { file, html } of await pages('fixture-production'))
      expect(alternatesIn(html), file).toEqual(expectedAlternates(file))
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

  test('the sitemap lists the two with their alternates, and no draft', async () => {
    const urls = await sitemapUrls('fixture-production')
    const withLinks = urls.filter((url) => url.links.length > 0)
    expect(
      withLinks.map((url) => url.loc.replace(/\/$/, '')).toSorted((a, b) => a.localeCompare(b)),
    ).toEqual(
      [
        origin,
        `${origin}/de`,
        ...staticPages.flatMap((page) => [`${origin}/${page}`, `${origin}/de/${page}`]),
      ].toSorted((a, b) => a.localeCompare(b)),
    )
    for (const url of withLinks) {
      const page = staticPages.find((name) => url.loc.endsWith(`/${name}`))
      expect(url.links, url.loc).toEqual(page === undefined ? set : setOfStatic(page))
    }
    expect(urls.filter((url) => /\/(?:es|fr|zh|pt-br)$/.test(url.loc))).toEqual([])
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

describe.each(translations)('the beta page in $tag', (language) => {
  const words = landingStrings[language.locale].landing
  const read = () => readText(outputRoot('beta'), `${language.locale}.html`)

  test('is a marked draft at its own address, in its own language', async () => {
    const html = await read()
    expect(html).toContain(`<html lang="${language.tag}"`)
    expect(canonicalOf(html)).toBe(`${origin}${language.path}`)
    expect(metaOf(html, 'robots')).toBe('noindex, nofollow')
    expect(alternatesIn(html)).toEqual([])
    expect(visibleText(html)).toContain(landingStrings[language.locale].chrome.draftLine)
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
      translated.filter((text) => text.split(' ').length > 3 && english.includes(text)),
      locale,
    ).toEqual([])
  }
})
