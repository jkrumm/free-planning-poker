import { describe, expect, test } from 'bun:test'
import { gzipSync } from 'bun'
import { allOutputs, listFiles, outputRoot, readText } from './output.ts'
import { outsideIslands } from '../scripts/page-scripts.ts'

// A site page's HTML is at most 13 kB gzip outside islands (12 kB until basalt-ui 3.25.0, whose header, footer and head
// scripts weigh about 160 B more on every page, 12.5 kB until the guide took a short answer, three pictures and two
// actions); its JavaScript has a budget of its own, 12 kB (make size-site).
const pageBudgetBytes = 13 * 1024

describe.each(allOutputs)('page budget, build %s', (output) => {
  test('every page is at most 13 kB gzip', async () => {
    const root = outputRoot(output)
    const over: string[] = []
    for (const rel of await listFiles(root)) {
      if (!rel.endsWith('.html')) continue
      // An island's markup is outside the budget, as its scripts are (scripts/page-scripts.ts).
      const size = gzipSync(outsideIslands(await readText(root, rel))).length
      if (size > pageBudgetBytes) over.push(`${rel}: ${size} bytes`)
    }
    expect(over).toEqual([])
  })
})
