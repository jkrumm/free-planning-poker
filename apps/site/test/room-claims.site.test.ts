import { describe, expect, test } from 'bun:test'
import { listFiles, outputRoot, readText, realOutputs } from './output.ts'

/** What a text once said about a room that does not exist: the room has one table, nothing sorts, no bar takes a click. */
const refused = ['grid of seats', 'sort into columns', 'grid view']

describe.each(realOutputs)('the texts describe the room, build %s', (output) => {
  test('no published page, twin or feed names a grid or sorted columns', async () => {
    const root = outputRoot(output)
    const found: string[] = []
    for (const file of await listFiles(root)) {
      if (!/\.(?:html|md|txt|xml|json)$/.test(file)) continue
      const text = (await readText(root, file)).toLowerCase()
      for (const phrase of refused) if (text.includes(phrase)) found.push(`${file}: ${phrase}`)
    }
    expect(found).toEqual([])
  })
})
