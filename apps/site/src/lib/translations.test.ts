import { afterAll, describe, expect, test } from 'bun:test'
import type { SitemapItem } from '@astrojs/sitemap'
import { LANDING_LANGUAGES, type LandingLocale } from '../data/landing-languages.ts'
import { entryFile, tempSite } from '../../test/temp-site.ts'
import type { IndexedEntry } from './content-index.ts'
import { alternatesOf } from './landing.ts'
import { sitemapOptions } from './sitemap.ts'
import {
  contentDraft,
  driftProblems,
  entriesIn,
  localeOfPath,
  localePath,
  localizedHref,
  readPageIndex,
  shownLocales,
  splitId,
  withDrafts,
  withoutLocale,
  type PageIndex,
} from './translations.ts'

const drafts = withDrafts('de,es,fr,zh,pt-br')
const german = withDrafts('es,fr,zh,pt-br')
const origin = 'https://free-planning-poker.com'

type Version = 'published' | 'draft'

/** An index from a page's English-form path to its locales, each a published page or a draft. */
const indexOf = (pages: Record<string, Partial<Record<LandingLocale, Version>>>): PageIndex =>
  new Map(
    Object.entries({ '/': { en: 'published', de: 'published' }, ...pages }).map(
      ([path, versions]) => [
        path,
        new Map(
          Object.entries(versions).map(([locale, version]) => [
            locale as LandingLocale,
            { draft: version === 'draft' },
          ]),
        ),
      ],
    ),
  )

const p = 'published'

describe('addresses in a language', () => {
  test('localeOfPath reads the first segment', () => {
    expect(localeOfPath('/de')).toBe('de')
    expect(localeOfPath('/de/guides/x')).toBe('de')
    expect(localeOfPath('/pt-br/guide')).toBe('pt-br')
    expect(localeOfPath('/deck')).toBe('en')
    expect(localeOfPath('/')).toBe('en')
  })

  test('withoutLocale gives the English form', () => {
    expect(withoutLocale('/de/guides/x')).toBe('/guides/x')
    expect(withoutLocale('/de')).toBe('/')
    expect(withoutLocale('/guides/x')).toBe('/guides/x')
  })

  test('localePath prefixes all but English', () => {
    expect(localePath('de', '/guides/x')).toBe('/de/guides/x')
    expect(localePath('de', '/')).toBe('/de')
    expect(localePath('en', '/guides/x')).toBe('/guides/x')
  })

  test('splitId parts a locale folder from the slug', () => {
    expect(splitId('de/decks')).toEqual({ locale: 'de', slug: 'decks' })
    expect(splitId('decks')).toEqual({ locale: 'en', slug: 'decks' })
    expect(splitId('deep/dive')).toEqual({ locale: 'en', slug: 'deep/dive' })
  })
})

describe('the publish switches', () => {
  test("contentDraft is false for English and the language's content.draft otherwise", () => {
    expect(contentDraft('en', drafts)).toBe(false)
    expect(contentDraft('de', drafts)).toBe(true)
    expect(contentDraft('de', german)).toBe(false)
  })

  test('content is published only where the landing page is', () => {
    for (const language of LANDING_LANGUAGES)
      if (!language.content.draft) expect(language.data.draft, language.locale).toBe(false)
  })
})

describe('entriesIn', () => {
  const entries = [
    { id: 'decks', data: { draft: false } },
    { id: 'de/decks', data: { draft: false } },
    { id: 'de/large', data: { draft: true } },
    { id: 'deep/dive', data: { draft: false } },
  ]
  const slugs = (list: { slug: string; data: { draft: boolean } }[]) =>
    list.map(({ slug, data }) => `${slug}${data.draft ? ' (draft)' : ''}`)

  test('an English list holds no translation', () => {
    expect(slugs(entriesIn(entries, 'en', german))).toEqual(['decks', 'deep/dive'])
  })

  test('a translation of a draft entry is a draft, whatever its own frontmatter says', () => {
    const withDraft = [
      { id: 'new', data: { draft: true } },
      { id: 'de/new', data: { draft: false } },
    ]
    expect(slugs(entriesIn(withDraft, 'de', german))).toEqual(['new (draft)'])
  })

  test('a language holds its own entries by slug, all drafts while its content is one', () => {
    expect(slugs(entriesIn(entries, 'de', german))).toEqual(['decks', 'large (draft)'])
    expect(slugs(entriesIn(entries, 'de', drafts))).toEqual(['decks (draft)', 'large (draft)'])
    expect(entriesIn(entries, 'de', german)[0]).toMatchObject({ id: 'de/decks', locale: 'de' })
  })
})

describe('readPageIndex', () => {
  const site = tempSite({
    'content/guides/decks.md': entryFile({ published: '2026-11-22' }),
    'content/guides/de/decks.md': entryFile({ published: '2026-11-22', draft: 'true' }),
    'content/vs/parabol.md': entryFile({ published: '2026-11-22' }),
    'content/vs/kollabe.md': entryFile({ published: '2026-11-22', draft: 'true' }),
    'content/vs/de/kollabe.md': entryFile({ published: '2026-11-22' }),
    'pillar/guide.md': entryFile({ published: '2026-11-22' }),
    'pillar/fr/guide.md': entryFile({ published: '2026-11-22' }),
    'src/strings.pages.es.ts': 'export {}\n',
    'src/strings.stats.fr.ts': 'export {}\n',
    'src/components/legal/imprint.zh.astro': '',
    'src/components/legal/privacy.zh.astro': '',
  })
  afterAll(site.remove)
  const index = readPageIndex(site)
  const locales = (path: string) => [...(index.get(path)?.keys() ?? [])]

  test('holds each entry and the pillar in the languages that have a file', () => {
    expect(locales('/guides/decks')).toEqual(['en', 'de'])
    expect(index.get('/guides/decks')?.get('de')).toEqual({ draft: true })
    expect(locales('/vs/parabol')).toEqual(['en'])
    // The English entry is a draft, so no translation of it is published before it.
    expect(index.get('/vs/kollabe')?.get('de')).toEqual({ draft: true })
    expect(locales('/guide')).toEqual(['en', 'fr'])
  })

  test('holds the static pages by their files, and the landing page in every language', () => {
    expect(locales('/about')).toEqual(['en', 'es'])
    expect(locales('/self-hosting')).toEqual(['en', 'es'])
    expect(locales('/analytics')).toEqual(['en', 'fr'])
    expect(locales('/imprint')).toEqual(['en', 'zh'])
    expect(locales('/privacy')).toEqual(['en', 'zh'])
    expect(locales('/')).toEqual(LANDING_LANGUAGES.map((language) => language.locale))
  })

  test('reads the files once per build', () => {
    expect(readPageIndex()).toBe(readPageIndex())
  })
})

describe('a draft English guide', () => {
  const site = tempSite({
    'content/.keep': '',
    'pillar/guide.md': entryFile({ published: '2026-11-22', draft: 'true' }),
    'pillar/fr/guide.md': entryFile({ published: '2026-11-22' }),
    'src/.keep': '',
  })
  afterAll(site.remove)

  test('holds its translations back', () => {
    expect(readPageIndex(site).get('/guide')?.get('fr')).toEqual({ draft: true })
  })
})

describe('the section index pages', () => {
  const site = tempSite({
    'content/vs/parabol.md': entryFile({ published: '2026-11-22' }),
    'content/vs/de/x.md': entryFile({ published: '2026-11-22' }),
    'content/guides/decks.md': entryFile({ published: '2026-11-22' }),
    'content/guides/de/decks.md': entryFile({ published: '2026-11-22', draft: 'true' }),
    'content/blog/post.md': entryFile({ published: '2026-11-22' }),
    'content/blog/de/post.md': entryFile({ published: '2026-11-22', draft: 'true' }),
    'content/glossary/de/spread.md': entryFile({ published: '2026-11-22' }),
    'content/glossary/de/velocity.md': entryFile({ published: '2026-11-22', draft: 'true' }),
    'pillar/guide.md': entryFile({ published: '2026-11-22' }),
    'src/.keep': '',
  })
  afterAll(site.remove)
  const index = readPageIndex(site)

  test('a language with an entry of a section has its index page, which pages link', () => {
    expect(localizedHref('de', '/vs', 'beta', index, german)).toBe('/de/vs')
    expect(localizedHref('de', '/vs', 'production', index, german)).toBe('/de/vs')
    expect(localizedHref('de', '/docs', 'beta', index, german)).toBe('/docs')
    expect(alternatesOf('/vs', german, index).map(({ hreflang }) => hreflang)).toEqual([
      'en',
      'de',
      'x-default',
    ])
  })

  test('is a draft only while every entry of that section and language is one', () => {
    expect(index.get('/blog')?.get('de')).toEqual({ draft: true })
    expect(index.get('/blog')?.get('en')).toEqual({ draft: false })
    expect(index.get('/glossary')?.get('de')).toEqual({ draft: false })
    expect(localizedHref('de', '/blog', 'production', index, german)).toBe('/blog')
    expect(localizedHref('de', '/blog', 'beta', index, german)).toBe('/de/blog')
  })

  test('the guides have none', () => {
    expect(index.has('/guides')).toBe(false)
  })
})

describe('localizedHref', () => {
  const index = indexOf({
    '/guides/decks': { en: p, de: p },
    '/guides/large': { en: p, de: 'draft' },
    '/vs/x': { en: p },
  })

  test('links the page in the language when this build shows it', () => {
    expect(localizedHref('de', '/guides/decks', 'beta', index, drafts)).toBe('/de/guides/decks')
    expect(localizedHref('de', '/guides/decks', 'production', index, drafts)).toBe('/guides/decks')
    expect(localizedHref('de', '/guides/decks#why', 'production', index, german)).toBe(
      '/de/guides/decks#why',
    )
    expect(localizedHref('de', '/guides/large', 'production', index, german)).toBe('/guides/large')
    expect(localizedHref('de', '/guides/large', 'beta', index, german)).toBe('/de/guides/large')
    expect(localizedHref('de', '/', 'production', index, german)).toBe('/de')
  })

  test('keeps the English href for a page the language lacks, for English, and for anything not a site page', () => {
    expect(localizedHref('de', '/vs/x', 'beta', index, german)).toBe('/vs/x')
    expect(localizedHref('en', '/guides/decks', 'beta', index, german)).toBe('/guides/decks')
    for (const href of [
      '/room/abc',
      '/api/health',
      'https://example.com/x',
      '#top',
      '//cdn.example.com',
    ])
      expect(localizedHref('de', href, 'beta', index, german)).toBe(href)
  })
})

describe('driftProblems', () => {
  test('a translation may name a term where the English title is the term', () => {
    const english = { data: { published: p, title: 'Spread' } }
    const chinese = { data: { published: p, title: '什么是跨度？', term: '跨度' } }
    expect(driftProblems(english, chinese)).toEqual([])
    expect(driftProblems(chinese, english).join()).toContain('the frontmatter keys')
  })

  const english = {
    data: {
      title: 'Decks',
      published: new Date('2026-11-22'),
      updated: new Date('2026-12-01'),
      figure: 'result',
      related: ['spread'],
    },
    body: 'See https://example.com/a. Then:\n\n<!-- figure:split -->\n',
  }
  const german = {
    data: {
      title: 'Kartendecks',
      published: new Date('2026-11-22'),
      updated: new Date('2026-12-14'),
      figure: 'result',
      related: ['spread'],
    },
    body: 'Siehe https://example.com/a, dann:\n\n<!-- figure:split -->\n',
  }

  test('is empty for a faithful translation', () => {
    expect(driftProblems(english, german)).toEqual([])
  })

  test('asks for no draft line: the language switch is the draft flag of a translation', () => {
    const published = { ...english, data: { ...english.data, draft: false } }
    expect(driftProblems(published, german)).toEqual([])
  })

  test('names a moved date, a lost key, a changed link list, a lost URL and a lost figure', () => {
    const { figure: _figure, ...lacking } = german.data
    const problems = driftProblems(english, {
      data: { ...lacking, published: new Date('2026-11-23'), related: ['consensus'] },
      body: 'Siehe.',
    })
    expect(problems).toHaveLength(6)
    expect(problems.join('\n')).toContain('published')
    expect(problems.join('\n')).toContain('the frontmatter keys')
    expect(problems.join('\n')).toContain('related')
    expect(problems.join('\n')).toContain('figure is undefined')
    expect(problems.join('\n')).toContain('the body lacks https://example.com/a')
    expect(problems.join('\n')).toContain('the body lacks <!-- figure:split -->')
  })

  test('holds a comparison to its tool, its check day and its facts', () => {
    const fact = {
      topic: 'Price',
      source: 'https://x.example/p',
      read: '2026-12-09',
      ahead: 'us',
      column: 'ads',
    }
    const vs = {
      data: { published: '2026-11-22', tool: { name: 'X' }, checked: '2026-12-09', facts: [fact] },
    }
    expect(
      driftProblems(vs, { data: { ...vs.data, facts: [{ ...fact, topic: 'Preis' }] } }),
    ).toEqual([])
    expect(
      driftProblems(vs, {
        data: { ...vs.data, checked: '2026-12-10', facts: [{ ...fact, ahead: 'them' }, fact] },
      }),
    ).toEqual([
      'checked is "2026-12-10", the English entry\'s is "2026-12-09"',
      "the number of facts is 2, the English entry's is 1",
      'facts[0].ahead is "them", the English entry\'s is "us"',
    ])
  })
})

describe('alternates of a translated page', () => {
  const both = indexOf({ '/guides/decks': { en: p, de: p }, '/guides/large': { en: p } })
  const set = [
    { hreflang: 'en', href: `${origin}/guides/decks` },
    { hreflang: 'de', href: `${origin}/de/guides/decks` },
    { hreflang: 'x-default', href: `${origin}/guides/decks` },
  ]

  test('names English, German and x-default while German content is published', () => {
    expect(alternatesOf('/de/guides/decks', german, both)).toEqual(set)
  })

  test('names nothing while German content is a draft, or for a page only English has', () => {
    expect(alternatesOf('/de/guides/decks', drafts, both)).toEqual([])
    expect(alternatesOf('/guides/large', german, both)).toEqual([])
  })

  test('names nothing for a translation that is itself a draft', () => {
    expect(
      alternatesOf('/guides/decks', german, indexOf({ '/guides/decks': { en: p, de: 'draft' } })),
    ).toEqual([])
  })
})

describe('sitemapOptions over translations', () => {
  const entry = (locale: LandingLocale, id: string, draft = false): IndexedEntry => ({
    section: 'guides',
    locale,
    id,
    data: {
      draft,
      published: new Date('2026-11-22'),
      updated: new Date(`2026-12-1${locale === 'en' ? 0 : 4}`),
    },
  })
  const entries = [entry('en', 'decks'), entry('de', 'decks'), entry('en', 'large')]
  const index = indexOf({ '/guides/decks': { en: p, de: p }, '/guides/large': { en: p } })
  const pillarDate = new Date('2026-12-09')
  const serialize = async (languages: typeof german, url: string) =>
    (await sitemapOptions(
      'production',
      entries,
      pillarDate,
      undefined,
      languages,
      index,
    ).serialize?.({
      url,
    } as SitemapItem)) as SitemapItem
  const links = [
    { lang: 'en', url: `${origin}/guides/decks` },
    { lang: 'de', url: `${origin}/de/guides/decks` },
    { lang: 'x-default', url: `${origin}/guides/decks` },
  ]

  test("writes the alternates and the translation's own lastmod while German content is published", async () => {
    const page = await serialize(german, `${origin}/de/guides/decks`)
    expect(page.links).toEqual(links)
    expect(page.lastmod).toBe('2026-12-14T00:00:00.000Z')
    expect((await serialize(german, `${origin}/guides/decks`)).links).toEqual(links)
  })

  test('writes none while German content is a draft, and drops the German page in production', async () => {
    expect((await serialize(drafts, `${origin}/guides/decks`)).links).toBeUndefined()
    const listed = (target: 'production' | 'beta', url: string) =>
      sitemapOptions(target, entries, pillarDate, undefined, drafts, index).filter?.(url)
    expect(listed('production', `${origin}/de/guides/decks`)).toBe(false)
    expect(listed('production', `${origin}/guides/decks`)).toBe(true)
    expect(listed('beta', `${origin}/de/guides/decks`)).toBe(true)
  })

  test('writes none for a page only English has', async () => {
    expect((await serialize(german, `${origin}/guides/large`)).links).toBeUndefined()
  })
})

describe('the versions of a page a build shows', () => {
  const index = indexOf({ '/guides/decks': { en: p, de: 'draft', fr: p } })

  test('are all that exist on beta, drafts included', () => {
    expect(shownLocales('/guides/decks', 'beta', index, drafts)).toEqual(['en', 'de', 'fr'])
  })

  test('are only the published ones in production', () => {
    expect(shownLocales('/guides/decks', 'production', index, drafts)).toEqual(['en'])
    expect(shownLocales('/guides/decks', 'production', index, withDrafts('es,zh,pt-br'))).toEqual([
      'en',
      'fr',
    ])
  })
})
