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

// A site page's HTML is at most 13 kB gzip, without what its islands render (a slot's content counts) (12 kB until basalt-ui 3.25.0, whose header, footer and head
// scripts weigh about 160 B more on every page, 12.5 kB until the guide took a short answer, three pictures and two
// actions), and without the head's hreflang links and the language list, about 200 B on a page with five versions,
// which every added language enlarges (withoutLanguageLinks); its JavaScript has a budget of its own, 12 kB (make size-site).
const pageBudgetBytes = 13 * 1024
// /roadmap is a list of sentences: every pending change, and after the cut the same text again as the release's section.
// 116 of them weigh 7.4 kB, more than the shared budget leaves, so the page has a limit of its own.
// /guide was full at 13 kB before the header's search: its island adds Astro's two inline scripts (the idle directive
// and the island element, 2 kB gzip) to every page, which only the guide has no room for.
// /de/privacy: the English page's words and ids in German, which runs about a tenth longer; at the shared budget it
// fits only until the owner's address and e-mail are printed in it (the fixture builds already print them).
// /guide (English) shows what it says: eight chapters with a table drawn in five states, rows of cards, three charts and
// a sheet, all of it HTML so that it reads without JavaScript. The five drawn tables alone are about 4 kB of it. The
// translations are still the one article, on the article's 15 kB, until they are translated anew.
const ownBudgetBytes: Record<string, number> = {
  'roadmap.html': 20 * 1024,
  'guide.html': 20 * 1024,
  // The earlier guide in German.
  'de/guide.html': 15 * 1024,
  // The same page in Brazilian Portuguese.
  'pt-br/guide.html': 15 * 1024,
  // The same page in French.
  'fr/guide.html': 15 * 1024,
  // The guide translated whole: the same budget as the guide it translates.
  'zh/guide.html': 15 * 1024,
  'de/privacy.html': 14 * 1024,
  // The Chinese landing page, the heaviest one, with both totals (Users and Estimates): 13,347 B on 2026-12-21.
  'zh.html': 14 * 1024,
}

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

describe.each(allOutputs)('page budget, build %s', (output) => {
  test('every page is at most 13 kB gzip, a translated guide 15 kB, the guide and the roadmap 20 kB', async () => {
    const root = outputRoot(output)
    const over: string[] = []
    for (const rel of await listFiles(root)) {
      if (!rel.endsWith('.html')) continue
      // An island's own markup is outside the budget, its slot content is not (scripts/page-scripts.ts).
      const size = gzipSync(withoutLanguageLinks(outsideIslands(await readText(root, rel)))).length
      if (size > (ownBudgetBytes[rel] ?? pageBudgetBytes)) over.push(`${rel}: ${size} bytes`)
    }
    expect(over).toEqual([])
  })
})
