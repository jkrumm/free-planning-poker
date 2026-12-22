import { describe, expect, test } from 'bun:test'
import { strings } from '../src/strings.en.ts'
import { allOutputs, listFiles, outputRoot, readText, realOutputs, type Output } from './output.ts'

// Every article (the guide and each entry): the byline under its h1 (and its lead, where it has one; a documentation page
// has none), the way into the room, and "On this page" at four or more h2.

// The guide and each entry. /data is a report with its own dates.
const articlePage = /^(?:guide|(?:guides|glossary|vs|blog|docs)\/[^/]+)\.html$/

/** The article pages of a build, by file, with the article's HTML. */
async function articlesOf(output: Output): Promise<[file: string, article: string][]> {
  const root = outputRoot(output)
  const found: [string, string][] = []
  for (const rel of await listFiles(root)) {
    if (!articlePage.test(rel)) continue
    const article = /<article[^>]*>[\s\S]*<\/article>/.exec(await readText(root, rel))?.[0]
    found.push([rel, article ?? ''])
  }
  return found
}

// The pages that lead into the room: every article but the documentation, whose readers are in it already.
const leadsIntoRoom = /^(?:guide|(?:guides|glossary|vs|blog)\/[^/]+)\.html$/

describe.each(allOutputs)('articles, build %s', (output) => {
  test.skipIf(!realOutputs.includes(output))(
    'every article that leads into the room offers it after its first section and again at its end (the guide in its last chapter), with a figure or a table',
    async () => {
      const articles = (await articlesOf(output)).filter(([rel]) => leadsIntoRoom.test(rel))
      expect(articles.length).toBeGreaterThan(0)
      for (const [rel, article] of articles) {
        const actions = article.split('data-slot="article-action"').slice(1)
        // A body of one section draws its action once, at the end; the guide's chapters end in one, under the sheet.
        const sections = [...article.matchAll(/<h2[^>]*\sid="[^"]+"/g)].length
        const once = rel === 'guide.html' || rel.startsWith('glossary/') || sections < 2
        expect(actions, rel).toHaveLength(once ? 1 : 2)
        for (const action of actions)
          expect(action.slice(0, 1200), rel).toContain(`href="${strings.start.href}"`)
        expect(article, rel).toMatch(/data-slot="site-picture"|<table[\s>]/)
      }
    },
  )

  test('every picture of the room an article shows is a file of the build, in both schemes', async () => {
    const root = outputRoot(output)
    const files = new Set(await listFiles(root))
    for (const [rel, article] of await articlesOf(output)) {
      for (const [, src] of article.matchAll(/\ssrc="(\/figures\/[^"]+)"/g))
        expect(files.has(src!.slice(1)), `${rel}: ${src}`).toBe(true)
      const names = new Set(
        [...article.matchAll(/\ssrc="\/figures\/([a-z]+)-(?:light|dark)\.webp"/g)].map((m) => m[1]),
      )
      for (const name of names) {
        expect(article, rel).toContain(`/figures/${name}-light.webp`)
        expect(article, rel).toContain(`/figures/${name}-dark.webp`)
      }
    }
  })

  test('every article h1 but a documentation page is followed by its byline: the author, the date and the reading time', async () => {
    const articles = (await articlesOf(output)).filter(([rel]) => leadsIntoRoom.test(rel))
    expect(articles.map(([rel]) => rel)).toContain('guide.html')
    for (const [rel, article] of articles) {
      const byline =
        /<\/h1>(?:\s*<p[^>]*>[^<]*<\/p>)?(?:\s*<[^p/][^>]*>)*\s*<p[^>]*>([\s\S]*?)<\/p>/.exec(
          article,
        )?.[1]
      expect(byline, rel).toContain('By <a href="/about">Johannes Krumm</a>')
      expect(byline, rel).toMatch(/<time datetime="\d{4}-\d{2}-\d{2}/)
      expect(byline, rel).toMatch(/\d+ min read/)
    }
  })

  test('a glossary term asks once and leads up to the glossary', async () => {
    const terms = (await articlesOf(output)).filter(([rel]) => rel.startsWith('glossary/'))
    if (realOutputs.includes(output)) expect(terms.length).toBeGreaterThan(0)
    for (const [rel, article] of terms) {
      expect(article.split('data-slot="article-action"'), rel).toHaveLength(2)
      expect(article.match(/href="\/room(?:\/new)?"/g), rel).toHaveLength(1)
      const crumbs = /<nav[^>]*data-slot="article-breadcrumb"[^>]*>([\s\S]*?)<\/nav>/.exec(
        article,
      )?.[1]
      expect(crumbs, rel).toContain('href="/glossary"')
    }
  })

  test('a documentation page ends with its pager alone: no further reading, no author, no link twice', async () => {
    const pages = (await articlesOf(output)).filter(([rel]) => rel.startsWith('docs/'))
    for (const [rel, article] of pages) {
      expect(article, rel).not.toContain('data-slot="article-related"')
      expect(article, rel).not.toContain('rel="author"')
      expect(article, rel).not.toContain('href="/about"')
      const end = article.slice(article.indexOf('aria-label="More pages"'))
      const hrefs = [...end.matchAll(/\shref="([^"]+)"/g)].map((match) => match[1])
      expect(hrefs.length, rel).toBeGreaterThan(1)
      expect(hrefs, rel).toEqual([...new Set(hrefs)])
    }
  })

  test('every article names its kind of page for article_cta', async () => {
    const kinds: Record<string, string> = { guide: 'guide', guides: 'guide' }
    for (const [rel, article] of await articlesOf(output)) {
      const section = rel.split(/[/.]/)[0]!
      const kind = /^<article[^>]*\sdata-page-type="([^"]*)"/.exec(article)?.[1]
      expect(kind, rel).toBe(kinds[section] ?? section)
    }
  })

  test('an article with four or more h2 lists them under "On this page", a shorter one has no list', async () => {
    for (const [rel, article] of await articlesOf(output)) {
      // The headings of the Markdown carry an id; the page's own (Questions, the related links) do not.
      const ids = [...article.matchAll(/<h2[^>]*\sid="([^"]+)"/g)].map((match) => match[1])
      const nav = new RegExp(
        `<nav[^>]*aria-label="${strings.onThisPage}"[^>]*>([\\s\\S]*?)</nav>`,
      ).exec(article)?.[1]
      const listed = [...(nav ?? '').matchAll(/href="#([^"]+)"/g)].map((match) => match[1])
      expect(listed, rel).toEqual(ids.length >= 4 ? ids : [])
    }
  })
})

test('the fixture guide with four h2 has the list', async () => {
  const html = await readText(outputRoot('fixture-production'), 'guides/published-guide.html')
  expect(html).toContain(`aria-label="${strings.onThisPage}"`)
  expect(html).toContain('href="#the-fourth-part"')
})
