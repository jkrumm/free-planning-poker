import { describe, expect, test } from 'bun:test'
import { gzipSync } from 'bun'
import { allOutputs, listFiles, outputRoot, readText } from './output.ts'
import { outsideIslands, pageScriptBytes, scriptBudgetBytes } from './script-budget.ts'

// docs/v9/ENGINEERING.md, Budgets: a site page is at most 12 kB gzip outside islands.
const pageBudgetBytes = 12 * 1024

describe.each(allOutputs)('page budget, build %s', (output) => {
  test('every page is at most 12 kB gzip', async () => {
    const root = outputRoot(output)
    const over: string[] = []
    for (const rel of await listFiles(root)) {
      if (!rel.endsWith('.html')) continue
      // An island's markup is outside the budget, as its scripts are (script-budget.ts).
      const size = gzipSync(outsideIslands(await readText(root, rel))).length
      if (size > pageBudgetBytes) over.push(`${rel}: ${size} bytes`)
    }
    expect(over).toEqual([])
  })
})

describe.each(allOutputs)('script budget, build %s', (output) => {
  test('the executable scripts of every page outside islands are at most 12 kB gzip', async () => {
    const root = outputRoot(output)
    const over: string[] = []
    for (const rel of await listFiles(root)) {
      if (!rel.endsWith('.html')) continue
      const size = pageScriptBytes(await readText(root, rel))
      if (size > scriptBudgetBytes) over.push(`${rel}: ${size} bytes`)
    }
    expect(over).toEqual([])
  })
})
