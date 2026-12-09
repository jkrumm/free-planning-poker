import { describe, expect, test } from 'bun:test'
import { headProblems } from './head.ts'
import { allOutputs, listFiles, outputRoot, pngSize, propertyOf, readText } from './output.ts'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

describe.each(allOutputs)('the head of every page, build %s', (output) => {
  test('has a title, a description, a canonical link and a social image that exists', async () => {
    const root = outputRoot(output)
    const files = await listFiles(root)
    const known = new Set(files)
    const failed: string[] = []
    for (const rel of files.filter((file) => file.endsWith('.html'))) {
      const html = await readText(root, rel)
      for (const problem of headProblems(html, (path) => known.has(path.slice(1))))
        failed.push(`${rel}: ${problem}`)
    }
    expect(failed).toEqual([])
  })

  test('every card is a PNG of 1200 by 630 pixels', async () => {
    const root = outputRoot(output)
    const cards = new Set<string>()
    for (const rel of (await listFiles(root)).filter((file) => file.endsWith('.html'))) {
      const image = propertyOf(await readText(root, rel), 'og:image')
      if (image !== undefined) cards.add(new URL(image).pathname.slice(1))
    }
    expect(cards.size).toBeGreaterThan(0)
    for (const rel of cards) {
      expect({ rel, size: pngSize(await readFile(join(root, rel))) }).toEqual({
        rel,
        size: { width: 1200, height: 630 },
      })
    }
  })

  test('every page has an image and no image is left over', async () => {
    const root = outputRoot(output)
    const files = await listFiles(root)
    const named = new Set<string>()
    // The card of a page, and for an Article its three crops, which its JSON-LD names.
    for (const rel of files.filter((file) => file.endsWith('.html'))) {
      for (const [image] of (await readText(root, rel)).matchAll(/\/og\/[^"\s]*?\.png/g))
        named.add(image.slice(1))
    }
    expect(files.filter((file) => file.startsWith('og/')).toSorted()).toEqual([...named].toSorted())
  })
})
