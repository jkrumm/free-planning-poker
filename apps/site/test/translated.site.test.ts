import { describe, expect, test } from 'bun:test'
import { LANDING_LANGUAGES } from '../src/data/landing-languages.ts'
import { landingStrings } from '../src/strings.landing.ts'
import { canonicalOf, listFiles, metaOf, outputRoot, readText, visibleText } from './output.ts'

const origin = 'https://free-planning-poker.com'
const german = LANDING_LANGUAGES.find((language) => language.locale === 'de')

const hreflangs = (html: string) =>
  [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(
    (match) => `${match[1]} ${match[2]}`,
  )

describe('a build with German published', () => {
  const root = () => outputRoot('fixture-production')
  const pages = [
    'de/guides/published-guide',
    'de/guides',
    'de/glossary/published-term',
    'de/glossary',
  ]

  test('has the guide, the term and both index pages, in German, each its own canonical', async () => {
    const files = await listFiles(root())
    for (const page of pages) {
      expect(files, page).toContain(`${page}.html`)
      const html = await readText(root(), `${page}.html`)
      expect(html, page).toContain('<html lang="de"')
      expect(canonicalOf(html), page).toBe(`${origin}/${page}`)
      expect(metaOf(html, 'robots'), page).toBe('index, follow')
      expect(visibleText(html), page).not.toContain('Draft:')
    }
  })

  test('the guide names its English version and itself; the term, which has none, names nothing', async () => {
    const guide = await readText(root(), 'de/guides/published-guide.html')
    expect(hreflangs(guide)).toEqual([
      `en ${origin}/guides/published-guide`,
      `de ${origin}/de/guides/published-guide`,
      `x-default ${origin}/guides/published-guide`,
    ])
    expect(hreflangs(await readText(root(), 'de/glossary/published-term.html'))).toEqual([])
    expect(hreflangs(await readText(root(), 'de/glossary.html'))).toEqual([])
  })

  test('a translated page links its own language and reads in it', async () => {
    const index = await readText(root(), 'de/guides.html')
    expect(index).toContain('href="/de/guides/published-guide"')
    expect(index).not.toContain('href="/guides/published-guide"')
    const guide = await readText(root(), 'de/guides/published-guide.html')
    expect(visibleText(guide)).toContain('Veröffentlichter Leitfaden')
    expect(visibleText(guide)).toContain('Wozu ein Beispiel?')
    const glossary = await readText(root(), 'de/glossary.html')
    expect(glossary).toContain('href="/de/glossary/published-term"')
    expect(visibleText(glossary)).toContain('Glossar')
  })

  test('no German page names a text of the English fixtures', async () => {
    const english = [
      'Published guide',
      'A published fixture guide',
      'Why a fixture?',
      'The first part',
    ]
    for (const file of (await listFiles(root())).filter((name) => name.startsWith('de/'))) {
      const text = visibleText(await readText(root(), file))
      for (const phrase of english) expect(text, file).not.toContain(phrase)
    }
  })

  test('the English index lists the guide once, and no translated page', async () => {
    const index = await readText(root(), 'guides.html')
    expect(index.match(/href="\/guides\/published-guide"/g)).toHaveLength(1)
    expect(index).not.toContain('href="/de/guides/published-guide"')
  })
})

describe('the blog in German, in a build with German published', () => {
  const root = () => outputRoot('fixture-production')
  const feedLink = /<link rel="alternate" type="application\/rss\+xml" href="([^"]*)"/

  test('has the index, the post and the feed, in German', async () => {
    const files = await listFiles(root())
    for (const page of ['de/blog.html', 'de/blog/published-post.html', 'de/blog/rss.xml'])
      expect(files, page).toContain(page)
    const index = await readText(root(), 'de/blog.html')
    expect(index).toContain('<html lang="de"')
    expect(index).toContain('href="/de/blog/published-post"')
    expect(index).not.toContain('href="/blog/published-post"')
    expect(index).not.toContain('Published post')
    expect(metaOf(index, 'robots')).toBe('index, follow')
    const post = await readText(root(), 'de/blog/published-post.html')
    expect(post).toContain('<html lang="de"')
    expect(canonicalOf(post)).toBe(`${origin}/de/blog/published-post`)
  })

  test('the German feed holds the German post, names its language and links only /de/blog/', async () => {
    const xml = await readText(root(), 'de/blog/rss.xml')
    expect(xml.match(/<item>/g)).toHaveLength(1)
    expect(xml).toContain('<language>de</language>')
    const links = [...xml.matchAll(/<item>[\s\S]*?<link>([^<]*)<\/link>/g)].map(
      (match) => match[1] ?? '',
    )
    expect(links).toHaveLength(1)
    for (const link of links) expect(link.startsWith(`${origin}/de/blog/`)).toBe(true)
  })

  test('the English feed lists no German post', async () => {
    const xml = await readText(root(), 'blog/rss.xml')
    expect(xml.match(/<item>/g)).toHaveLength(1)
    expect(xml).not.toContain('/de/')
    expect(xml).not.toContain('<language>')
  })

  test('every page names the feed of its language in its head', async () => {
    const files = (await listFiles(root())).filter((file) => file.endsWith('.html'))
    for (const file of files) {
      const feed = feedLink.exec(await readText(root(), file))?.[1]
      const german = file.startsWith('de/') || file === 'de.html'
      expect(feed, file).toBe(`${origin}${german ? '/de' : ''}/blog/rss.xml`)
    }
  })
})

describe('the documentation in German, in a build with German published', () => {
  const root = () => outputRoot('fixture-production')

  test('has the index and the page, in German, with no search and none of the English search index', async () => {
    const files = await listFiles(root())
    for (const page of ['de/docs.html', 'de/docs/published-doc.html'])
      expect(files, page).toContain(page)
    expect(files).not.toContain('de/docs/search.html')
    for (const page of ['de/docs', 'de/docs/published-doc']) {
      const html = await readText(root(), `${page}.html`)
      expect(html, page).toContain('<html lang="de"')
      expect(canonicalOf(html), page).toBe(`${origin}/${page}`)
      expect(metaOf(html, 'robots'), page).toBe('index, follow')
      expect(html, page).not.toContain('docs/search')
      expect(html, page).not.toContain('data-pagefind-body')
      expect(visibleText(html), page).not.toContain('Draft:')
    }
  })

  test('the index is in German and lists the German page under its own prefix', async () => {
    const index = await readText(root(), 'de/docs.html')
    expect(index).toContain('href="/de/docs/published-doc"')
    expect(index).not.toContain('href="/docs/')
    expect(visibleText(index)).toContain('Dokumentation')
    expect(visibleText(index)).toContain('Veröffentlichte Doku-Seite')
    expect(visibleText(index)).not.toContain('Documentation')
  })

  test('the page links the index and reads in German', async () => {
    const html = await readText(root(), 'de/docs/published-doc.html')
    expect(html).toContain('aria-label="Weitere Seiten"')
    expect(html).toContain('href="/de/docs"')
    expect(visibleText(html)).toContain('Alle Seiten')
  })

  test('the English index lists no German page', async () => {
    const index = await readText(root(), 'docs.html')
    expect(index).not.toContain('href="/de/docs')
    expect(index).not.toContain('published-doc')
  })
})

describe('the documentation in the fixture-beta build, where German is a draft', () => {
  const root = () => outputRoot('fixture-beta')

  test('the German index and page are marked drafts', async () => {
    const draftLine = landingStrings.de.chrome.draftLine
    for (const page of ['de/docs', 'de/docs/published-doc']) {
      const html = await readText(root(), `${page}.html`)
      expect(metaOf(html, 'robots'), page).toBe('noindex, nofollow')
      expect(visibleText(html), page).toContain(draftLine)
    }
  })
})

describe('the fixture-beta build, where German is a draft', () => {
  const root = () => outputRoot('fixture-beta')

  test('builds the German pages as marked drafts that name no other language', async () => {
    const draftLine = landingStrings.de.chrome.draftLine
    for (const page of [
      'de/guides/published-guide',
      'de/guides',
      'de/glossary/published-term',
      'de/glossary',
    ]) {
      const html = await readText(root(), `${page}.html`)
      expect(html, page).toContain('<html lang="de"')
      expect(canonicalOf(html), page).toBe(`${origin}/${page}`)
      expect(metaOf(html, 'robots'), page).toBe('noindex, nofollow')
      expect(hreflangs(html), page).toEqual([])
      expect(visibleText(html), page).toContain(draftLine)
    }
  })

  test('the English guides index lists the guide once, and no translation', async () => {
    const index = await readText(root(), 'guides.html')
    expect(index.match(/href="\/guides\/published-guide"/g)).toHaveLength(1)
    expect(index).not.toContain('href="/de/guides/published-guide"')
  })
})

describe('the blog in the fixture-beta build, where German is a draft', () => {
  const root = () => outputRoot('fixture-beta')

  test('the German index and post are marked drafts, and the feed exists', async () => {
    const draftLine = landingStrings.de.chrome.draftLine
    for (const page of ['de/blog', 'de/blog/published-post']) {
      const html = await readText(root(), `${page}.html`)
      expect(metaOf(html, 'robots'), page).toBe('noindex, nofollow')
      expect(visibleText(html), page).toContain(draftLine)
    }
    expect(await listFiles(root())).toContain('de/blog/rss.xml')
  })
})

describe.each(['beta', 'fixture-beta'] as const)('the %s build', (output) => {
  test('no page names a language whose content is a draft in its head', async () => {
    const root = outputRoot(output)
    const draft = LANDING_LANGUAGES.filter((language) => language.content.draft)
    for (const file of (await listFiles(root)).filter((name) => name.endsWith('.html')))
      expect(
        hreflangs(await readText(root, file)).filter((line) =>
          draft.some((language) => line.startsWith(`${language.tag} `)),
        ),
        file,
      ).toEqual([])
  })
})

// The answer is derived from the build (lib/docs-languages.ts), so it cannot contradict a published translation.
test('the languages page says which languages its build has the documentation in', async () => {
  const production = await readText(outputRoot('production'), 'docs/languages.html')
  expect(visibleText(production)).toContain('No. The documentation is in English.')
  const beta = await readText(outputRoot('beta'), 'docs/languages.html')
  expect(visibleText(beta)).toMatch(/Yes\. The documentation is also in [^.]*German/)
  for (const html of [production, beta]) expect(html).not.toContain('{documentationLanguages}')
})

test('a translation of an English draft is not built in production, even with German published', async () => {
  const page = 'de/guides/draft-guide.html'
  expect(await listFiles(outputRoot('fixture-production'))).not.toContain(page)
  expect(await listFiles(outputRoot('fixture-beta'))).toContain(page)
})

test('German is a draft in the real production build, which has no folder for it', async () => {
  expect(german?.content.draft).toBe(true)
  expect(
    (await listFiles(outputRoot('production'))).filter((file) => file.startsWith('de/')),
  ).toEqual([])
})
