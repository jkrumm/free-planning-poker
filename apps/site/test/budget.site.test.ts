import { describe, expect, test } from 'bun:test'
import { gzipSync } from 'bun'
import { allOutputs, listFiles, outputRoot, readText } from './output.ts'
import { outsideIslands } from '../scripts/page-scripts.ts'

// A site page's HTML is at most 13 kB gzip, without what its islands render (a slot's content counts) (12 kB until basalt-ui 3.25.0, whose header, footer and head
// scripts weigh about 160 B more on every page, 12.5 kB until the guide took a short answer, three pictures and two
// actions); its JavaScript has a budget of its own, 12 kB (make size-site).
const pageBudgetBytes = 13 * 1024
// /roadmap is a list of sentences: every pending change, and after the cut the same text again as the release's section.
// 116 of them weigh 7.4 kB, more than the shared budget leaves, so the page has a limit of its own.
// /guide was full at 13 kB before the header's search: its island adds Astro's two inline scripts (the idle directive
// and the island element, 2 kB gzip) to every page, which only the guide has no room for.
// /de/privacy: the English page's words and ids in German, which runs about a tenth longer; at the shared budget it
// fits only until the owner's address and e-mail are printed in it (the fixture builds already print them).
const ownBudgetBytes: Record<string, number> = {
  'roadmap.html': 20 * 1024,
  'guide.html': 15 * 1024,
  // The same page in German.
  'de/guide.html': 15 * 1024,
  // The same page in Brazilian Portuguese.
  'pt-br/guide.html': 15 * 1024,
  // The same page in French.
  'fr/guide.html': 15 * 1024,
  // The guide translated whole: the same budget as the guide it translates.
  'zh/guide.html': 15 * 1024,
  'de/privacy.html': 14 * 1024,
}

describe.each(allOutputs)('page budget, build %s', (output) => {
  test('every page is at most 13 kB gzip, the guide 15 kB, the roadmap 20 kB', async () => {
    const root = outputRoot(output)
    const over: string[] = []
    for (const rel of await listFiles(root)) {
      if (!rel.endsWith('.html')) continue
      // An island's own markup is outside the budget, its slot content is not (scripts/page-scripts.ts).
      const size = gzipSync(outsideIslands(await readText(root, rel))).length
      if (size > (ownBudgetBytes[rel] ?? pageBudgetBytes)) over.push(`${rel}: ${size} bytes`)
    }
    expect(over).toEqual([])
  })
})
