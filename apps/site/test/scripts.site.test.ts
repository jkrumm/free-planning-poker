import { describe, expect, test } from 'bun:test'
import { allOutputs, listFiles, outputRoot, readText } from './output.ts'
import { allowlist } from './script-allowlist.ts'
import { notAllowed, scriptsIn } from './scripts.ts'

describe.each(allOutputs)('zero JavaScript by default, build %s', (output) => {
  test('no executable script and no emitted .js file outside the allowlist', async () => {
    expect(notAllowed(await scriptsIn(outputRoot(output)), allowlist)).toEqual([])
  })

  test('no header holds an island, so React does not load for a search nobody opened', async () => {
    const root = outputRoot(output)
    const pages = (await listFiles(root)).filter((file) => file.endsWith('.html'))
    const withIsland: string[] = []
    for (const page of pages) {
      const header = /<header[\s\S]*?<\/header>/.exec(await readText(root, page))?.[0]
      if (header?.includes('<astro-island')) withIsland.push(page)
    }
    expect(withIsland).toEqual([])
  })
})

test('every allowlist entry names its page and gives a reason', () => {
  for (const entry of allowlist) {
    expect(entry.reason.length).toBeGreaterThan(40)
    // A script of a named page, one emitted file named by its chunk, or a file of the search runtime.
    expect(entry.match).toMatch(
      /^[\w./-]*\.html: <script|^_astro\/[\w.-]+[.-]$|^pagefind\/[\w-]+\.js: emitted JavaScript file$/,
    )
  }
})

test('every allowlist entry matches a script of one of the four builds', async () => {
  const found = (
    await Promise.all(allOutputs.map((output) => scriptsIn(outputRoot(output))))
  ).flat()
  const unused = allowlist.filter((entry) => !found.some((item) => item.includes(entry.match)))
  expect(unused.map((entry) => entry.match)).toEqual([])
})
