import { describe, expect, test } from 'bun:test'
import { gzipSync } from 'bun'
import { allOutputs, listFiles, outputRoot, readText } from './output.ts'
import { outsideIslands } from '../scripts/page-scripts.ts'

// A site page's HTML is at most 12 kB gzip outside islands; its JavaScript has a budget of its own (make size-site).
const pageBudgetBytes = 12 * 1024

describe.each(allOutputs)('page budget, build %s', (output) => {
  test('every page is at most 12 kB gzip', async () => {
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
