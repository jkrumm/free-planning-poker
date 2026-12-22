import { describe, expect, test } from 'bun:test'
import { gzipSync } from 'bun'
import { allOutputs, listFiles, outputRoot, readText } from './output.ts'
import { outsideIslands } from '../scripts/page-scripts.ts'

/**
 * The page without what each published version of it adds: a `<link rel="alternate" hreflang>` and an
 * `og:locale:alternate` meta in the head, and an entry in the language list (components/language-links.astro). Both grow by one with every language, so counting them would
 * push a page over its budget whenever another language arrives, and the translated text would be cut for it.
 */
export function withoutLanguageLinks(html: string): string {
  return html
    .replace(/<link\b[^>]*\shreflang=[^>]*>/g, '')
    .replace(/<meta property="og:locale:alternate"[^>]*>/g, '')
    .replace(/<nav\b[^>]*\sdata-languages\b[\s\S]*?<\/nav>/g, '')
}

// A page's HTML is at most 21 kB gzip, without what its islands render (a slot's content counts) and without the head's
// hreflang links and the language list, which every added language enlarges (withoutLanguageLinks); its JavaScript has a
// budget of its own, 12 kB (make size-site). One number for every page and language: the earlier 13 kB, with exceptions
// page by page, was met by cutting sentences from translations. 21 kB holds the longest page, the Chinese guide, and is under a
// tenth of a second on a slow phone connection; speed is measured in make lab-site.
const pageBudgetBytes = 21 * 1024

test('the language links of a page are left out of its size, nothing else', () => {
  const html = [
    '<head><link rel="alternate" hreflang="de" href="https://example.com/de/a"><meta property="og:locale:alternate" content="de_DE"><meta property="og:locale" content="en_US"><link rel="alternate" type="application/rss+xml" href="/rss.xml"></head>',
    '<nav aria-label="Languages" data-languages data-pagefind-ignore><ul><li><a hreflang="de" href="/de/a">Deutsch</a></li></ul></nav>',
    '<nav aria-label="Main"><a href="/a">A</a></nav><a hreflang="de" href="/de/a">in text</a>',
  ].join('')
  expect(withoutLanguageLinks(html)).toBe(
    '<head><meta property="og:locale" content="en_US"><link rel="alternate" type="application/rss+xml" href="/rss.xml"></head><nav aria-label="Main"><a href="/a">A</a></nav><a hreflang="de" href="/de/a">in text</a>',
  )
})

// The islands of /analytics are its content: figures and charts drawn at build time, and the words each island takes in
// the page's language. The budget above leaves them out, so the page has one of its own over everything it sends: 25 kB
// in the longest language (2026-12-22), and room for a second deck. History, visits and returning users are read in the
// browser; a series written into the page breaks this first.
const statisticsBudgetBytes = 30 * 1024

describe.each(allOutputs)('page budget, build %s', (output) => {
  test('the statistics page is at most 30 kB gzip with its islands, in every language', async () => {
    const root = outputRoot(output)
    const pages = (await listFiles(root)).filter((rel) => /(?:^|\/)analytics\.html$/.test(rel))
    expect(pages).toContain('analytics.html')
    const sizes = await Promise.all(
      pages.map(async (rel) => [rel, gzipSync(await readText(root, rel)).length] as const),
    )
    expect(sizes.filter(([, size]) => size > statisticsBudgetBytes)).toEqual([])
  })

  test('every page is at most 21 kB gzip', async () => {
    const root = outputRoot(output)
    const over: string[] = []
    for (const rel of await listFiles(root)) {
      if (!rel.endsWith('.html')) continue
      // An island's own markup is outside the budget, its slot content is not (scripts/page-scripts.ts).
      const size = gzipSync(withoutLanguageLinks(outsideIslands(await readText(root, rel)))).length
      if (size > pageBudgetBytes) over.push(`${rel}: ${size} bytes`)
    }
    expect(over).toEqual([])
  })
})
