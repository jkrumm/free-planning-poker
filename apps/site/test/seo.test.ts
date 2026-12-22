import { describe, expect, test } from 'bun:test'
import {
  canonicalProblems,
  descriptionProblems,
  hreflangProblems,
  jsonLdProblems,
  kindOf,
  pageFacts,
  sitemapProblems,
  sitemapUrls,
  titleProblems,
  units,
  urlOf,
  type PageFacts,
  type SitemapBuild,
} from './seo.ts'

const origin = 'https://free-planning-poker.com'

const block = (type: string, extra: object = {}) => ({ '@type': type, ...extra })

const article = (extra: object = {}) =>
  block('Article', { datePublished: '2026-11-01', dateModified: '2026-11-02', ...extra })

type Planted = {
  file?: string
  title?: string
  ogTitle?: string
  description?: string
  ogDescription?: string
  lang?: string
  canonical?: string
  ogLocale?: string
  ogLocaleAlternates?: string[]
  robots?: string
  alternates?: [string, string][]
  blocks?: object[]
  body?: string
}

/** A built page that passes every rule unless a field plants a fault. */
function page({
  file = 'guides/decks.html',
  title = 'A title of fair length',
  ogTitle = title,
  description = 'A description that is long enough to pass the lower limit.',
  ogDescription = description,
  lang = 'en',
  canonical = urlOf(file),
  ogLocale = 'en_US',
  ogLocaleAlternates = [],
  robots = 'index, follow',
  alternates = [],
  blocks = [block('Organization'), block('WebSite'), article(), block('BreadcrumbList')],
  body = '',
}: Planted = {}): PageFacts {
  const meta = (property: string, content: string) =>
    `<meta property="${property}" content="${content}">`
  return pageFacts(
    file,
    `<html lang="${lang}"><head><title>${title}</title>` +
      `<meta name="description" content="${description}"><meta name="robots" content="${robots}">` +
      `<link rel="canonical" href="${canonical}">` +
      alternates
        .map(([tag, href]) => `<link rel="alternate" hreflang="${tag}" href="${href}">`)
        .join('') +
      meta('og:title', ogTitle) +
      meta('og:description', ogDescription) +
      meta('og:locale', ogLocale) +
      ogLocaleAlternates.map((locale) => meta('og:locale:alternate', locale)).join('') +
      blocks
        .map((data) => `<script type="application/ld+json">${JSON.stringify(data)}</script>`)
        .join('') +
      `</head><body>${body}</body></html>`,
  )
}

test('a CJK character and a full-width sign count twice', () => {
  expect(units('ab扑克，')).toBe(8)
})

test('a file names its address and its kind', () => {
  expect(urlOf('index.html')).toBe(`${origin}/`)
  expect(urlOf('de.html')).toBe(`${origin}/de`)
  expect(urlOf('de/guides/x.html')).toBe(`${origin}/de/guides/x`)
  expect(kindOf('de.html')).toBe('/')
  expect(kindOf('pt-br/guides/x.html')).toBe('/guides/x')
})

describe('title and description', () => {
  test('a page within the limits passes', () => {
    expect([...titleProblems(page()), ...descriptionProblems(page())]).toEqual([])
  })

  test("the product's name twice in a title fails", () => {
    const title = 'Free Planning Poker - Free Planning Poker vs X'
    expect(titleProblems(page({ title }))).toEqual(['title names the product 2 times'])
  })

  test('a title may begin with the name on a landing or comparison page only', () => {
    const title = 'Free Planning Poker - Self-Hosting'
    expect(titleProblems(page({ file: 'self-hosting.html', title }))).toEqual([
      "title begins with the product's name, not with the page's subject",
    ])
    for (const file of ['index.html', 'de.html', 'vs/x.html', 'zh/vs/x.html'])
      expect(titleProblems(page({ file, title }))).toEqual([])
  })

  test('a title too short or too long fails', () => {
    expect(titleProblems(page({ title: 'Short' }))).toEqual(['title is 5 units, not 10 to 90'])
    expect(titleProblems(page({ title: 'x'.repeat(91) }))).toHaveLength(1)
    expect(titleProblems(page({ title: '扑'.repeat(46) }))).toHaveLength(1)
  })

  test('a description too short or too long fails', () => {
    expect(descriptionProblems(page({ description: 'x'.repeat(39) }))).toHaveLength(1)
    expect(descriptionProblems(page({ description: 'x'.repeat(183) }))).toHaveLength(1)
  })

  test('a social title or description that differs fails', () => {
    expect(titleProblems(page({ ogTitle: 'Another title entirely' }))).toEqual([
      'og:title is not the title',
    ])
    expect(descriptionProblems(page({ ogDescription: 'Another' }))).toEqual([
      'og:description is not the description',
    ])
  })
})

describe('canonical and language', () => {
  const german = { file: 'de/guides/decks.html', lang: 'de', ogLocale: 'de_DE' }

  test('a translation that names itself passes', () => {
    expect(canonicalProblems(page(german))).toEqual([])
  })

  test("a translation that names the English page's address fails", () => {
    expect(
      canonicalProblems(page({ ...german, canonical: `${origin}/guides/decks` })),
    ).toHaveLength(1)
  })

  test('another html lang or og:locale than the prefix fails', () => {
    expect(canonicalProblems(page({ ...german, lang: 'en' }))).toEqual(['html lang is en, not de'])
    expect(canonicalProblems(page({ ...german, ogLocale: 'en_US' }))).toEqual([
      'og:locale is en_US, not de_DE',
    ])
  })
})

describe('hreflang', () => {
  const en = `${origin}/guides/decks`
  const de = `${origin}/de/guides/decks`
  const set: [string, string][] = [
    ['en', en],
    ['de', de],
    ['x-default', en],
  ]
  const english = (planted: Planted = {}) =>
    page({ alternates: set, ogLocaleAlternates: ['de_DE'], ...planted })
  const german = (planted: Planted = {}) =>
    page({
      file: 'de/guides/decks.html',
      lang: 'de',
      ogLocale: 'de_DE',
      alternates: set,
      ogLocaleAlternates: ['en_US'],
      ...planted,
    })
  const problems = (first: PageFacts, ...others: PageFacts[]) =>
    hreflangProblems(first, new Map([first, ...others].map((facts) => [urlOf(facts.file), facts])))

  test('two versions that name each other pass, and so does a page that names none', () => {
    expect(problems(english(), german())).toEqual([])
    expect(problems(german(), english())).toEqual([])
    expect(problems(page())).toEqual([])
  })

  test('a version that names no one back fails', () => {
    expect(problems(english(), german({ alternates: [], ogLocaleAlternates: [] }))).toEqual([
      `${de} names another hreflang set`,
    ])
  })

  test('a version that is no page of the build fails', () => {
    expect(problems(english())).toEqual([`hreflang names ${de}, which is no page of the build`])
  })

  test('a set without the page itself fails', () => {
    const facts = german({ alternates: [set[0]!, set[2]!] })
    expect(problems(facts, english())).toContain('hreflang de is not the page itself')
  })

  test('an x-default other than the English page fails', () => {
    const facts = english({ alternates: [set[0]!, set[1]!, ['x-default', de]] })
    expect(problems(facts, german())).toContain(`x-default is not the English page ${en}`)
  })

  test('a tag that is no language, or listed twice, fails', () => {
    expect(problems(english({ alternates: [...set, ['es-419', en]] }), german())).toContain(
      'hreflang es-419 is no language',
    )
    expect(problems(english({ alternates: [...set, set[1]!] }), german())).toContain(
      'a hreflang is listed twice',
    )
  })

  test('og:locale:alternate that does not name the other versions fails', () => {
    expect(problems(english({ ogLocaleAlternates: [] }), german())).toHaveLength(1)
    expect(problems(page({ ogLocaleAlternates: ['de_DE'] }))).toHaveLength(1)
  })

  test('a noindex page with hreflang fails', () => {
    expect(problems(english({ robots: 'noindex, nofollow' }), german())).toContain(
      'a noindex page carries hreflang',
    )
  })
})

describe('JSON-LD per page kind', () => {
  const base = [block('Organization'), block('WebSite')]
  const trail = block('BreadcrumbList', { itemListElement: [{ name: 'Home' }, { name: 'Decks' }] })
  const crumbs = (names: string[]) =>
    `<nav aria-label="Breadcrumb" data-slot="article-breadcrumb"><ol>${names
      .map((name) => `<li><a href="/">${name}</a></li>`)
      .join('')}</ol></nav>`

  test.each([
    ['index.html', [block('SoftwareApplication')]],
    ['guide.html', [article(), block('BreadcrumbList')]],
    ['analytics.html', [article(), block('BreadcrumbList')]],
    ['about.html', [block('ProfilePage'), block('BreadcrumbList')]],
    ['glossary.html', [block('DefinedTermSet'), block('BreadcrumbList')]],
    ['glossary/spread.html', [article(), block('DefinedTerm'), block('BreadcrumbList')]],
    ['vs.html', [block('BreadcrumbList')]],
  ])('%s passes with its types and fails without any one of them', (file, own) => {
    const blocks = [...base, ...own]
    expect(jsonLdProblems(page({ file, blocks }))).toEqual([])
    for (const [index, { '@type': type }] of blocks.entries())
      expect(jsonLdProblems(page({ file, blocks: blocks.toSpliced(index, 1) }))).toEqual([
        `not exactly one ${type}`,
      ])
  })

  test('a second Article fails', () => {
    const blocks = [...base, article(), article(), block('BreadcrumbList')]
    expect(jsonLdProblems(page({ blocks }))).toEqual(['not exactly one Article'])
  })

  test('a SoftwareApplication off the landing page fails', () => {
    const blocks = [...base, block('SoftwareApplication'), block('BreadcrumbList')]
    expect(jsonLdProblems(page({ file: 'vs.html', blocks }))).toEqual([
      'SoftwareApplication off the landing page',
    ])
  })

  test('a noindex page with a BreadcrumbList fails', () => {
    const blocks = [...base, block('BreadcrumbList')]
    expect(jsonLdProblems(page({ file: '404.html', robots: 'noindex, nofollow', blocks }))).toEqual(
      ['BreadcrumbList on a noindex page'],
    )
  })

  test('a translated Article that does not name its language fails', () => {
    const facts = (inLanguage: string) =>
      page({
        file: 'de/guides/decks.html',
        lang: 'de',
        blocks: [...base, article({ inLanguage }), block('BreadcrumbList')],
      })
    expect(jsonLdProblems(facts('de'))).toEqual([])
    expect(jsonLdProblems(facts('en'))).toEqual(['Article inLanguage is en, not de'])
  })

  test('an Article modified before it was published fails', () => {
    const blocks = [...base, article({ dateModified: '2026-10-01' }), block('BreadcrumbList')]
    expect(jsonLdProblems(page({ blocks }))).toHaveLength(1)
  })

  test('a BreadcrumbList that names other steps than the visible breadcrumb fails', () => {
    const blocks = [...base, article(), trail]
    expect(jsonLdProblems(page({ blocks, body: crumbs(['Home', 'Decks']) }))).toEqual([])
    expect(jsonLdProblems(page({ blocks, body: crumbs(['Home', 'Cards']) }))).toEqual([
      'BreadcrumbList names [Home,Decks] are not the breadcrumb [Home,Cards]',
    ])
  })

  test('a FAQPage question the page does not print fails', () => {
    const faq = block('FAQPage', { mainEntity: [{ name: 'Why a fixture?' }] })
    const blocks = [...base, article(), block('BreadcrumbList'), faq]
    expect(jsonLdProblems(page({ blocks, body: '<p>Why a  fixture?</p>' }))).toEqual([])
    expect(jsonLdProblems(page({ blocks }))).toEqual([
      'FAQPage: the question "Why a fixture?" is not on the page',
    ])
  })
})

describe('the sitemap', () => {
  const url = `${origin}/guides/decks`
  const build: SitemapBuild = {
    beta: false,
    languages: [{ locale: 'de', data: { draft: true }, content: { draft: true } }],
    days: new Map([[url, '2026-11-01']]),
  }
  const entry = (loc = url, lastmod = '2026-11-01T00:00:00.000Z', links = '') =>
    `<url><loc>${loc}</loc>${lastmod === '' ? '' : `<lastmod>${lastmod}</lastmod>`}${links}</url>`
  const problems = (
    xml: string,
    pages: PageFacts[] = [page()],
    planted: Partial<SitemapBuild> = {},
  ) =>
    sitemapProblems(sitemapUrls(xml), new Map(pages.map((facts) => [urlOf(facts.file), facts])), {
      ...build,
      ...planted,
    })

  test('the indexable pages with their content days pass', () => {
    expect(problems(entry())).toEqual([])
  })

  test('a url that is no page, or an indexable page that is no url, fails', () => {
    expect(problems(entry() + entry(`${origin}/gone`, ''))).toEqual([
      `${origin}/gone: listed, but no page of the build`,
    ])
    expect(problems('')).toEqual([`${url}: indexable, but not listed`])
  })

  test('a noindex page fails, unless it is a draft on beta', () => {
    const draft = [page({ robots: 'noindex, nofollow' })]
    expect(problems(entry(), draft)).toEqual([`${url}: listed, but not indexable`])
    expect(problems(entry(), draft, { beta: true })).toEqual([])
  })

  test('the 404 page fails, on beta too', () => {
    const file = '404.html'
    const facts = page({ file, robots: 'noindex, nofollow' })
    expect(problems(entry(urlOf(file), ''), [facts], { beta: true })).toEqual([
      `${urlOf(file)}: listed, but not indexable`,
    ])
  })

  test("alternates other than the page's hreflang set fail", () => {
    const link = `<xhtml:link rel="alternate" hreflang="en" href="${url}"/>`
    expect(problems(entry(url, '2026-11-01', link))).toEqual([
      `${url}: the alternates are not the page's hreflang set`,
    ])
  })

  test("a lastmod that is not the content's day fails, and so does one on an undated page", () => {
    expect(problems(entry(url, '2026-12-16T00:00:00.000Z'))).toHaveLength(1)
    expect(problems(entry(url, ''))).toHaveLength(1)
    expect(problems(entry(), [page()], { days: new Map() })).toHaveLength(1)
  })

  test('a prefix of a draft language fails in a production build', () => {
    const file = 'de/guides/decks.html'
    const xml = entry(urlOf(file), '')
    expect(problems(xml, [page({ file })])).toEqual([
      `${urlOf(file)}: the prefix of a language that is a draft`,
    ])
    expect(problems(xml, [page({ file })], { beta: true })).toEqual([])
  })
})
