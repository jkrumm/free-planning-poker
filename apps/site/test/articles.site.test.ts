import { describe, expect, test } from 'bun:test'
import { strings } from '../src/strings.en.ts'
import { allOutputs, listFiles, outputRoot, readText, type Output } from './output.ts'

// Every article (the guide and each entry): the byline under its h1 (and its lead, where it has one), and "On this page" at
// four or more h2.

// The guide and each entry. /data is a report with its own dates, and the documentation's search page is no entry.
const articlePage = /^(?:guide|(?:guides|glossary|vs|blog|docs)\/(?!search\.)[^/]+)\.html$/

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

describe.each(allOutputs)('articles, build %s', (output) => {
  test('every article h1 is followed by its byline: the author, the date and the reading time', async () => {
    const articles = await articlesOf(output)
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
