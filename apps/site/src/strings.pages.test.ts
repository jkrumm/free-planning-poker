import { describe, expect, test } from 'bun:test'
import { readdirSync } from 'node:fs'
import { inlineMarkup } from './lib/inline-markup.ts'
import { pageWords, type PageWords } from './strings.pages.ts'

type Node = string | readonly Node[] | { readonly [key: string]: Node }

/** Every sentence of a words object with the path to it, in document order. */
function leaves(node: Node, path = ''): [string, string][] {
  if (typeof node === 'string') return [[path, node]]
  const entries = Array.isArray(node)
    ? node.map((item, at) => [String(at), item] as const)
    : Object.entries(node)
  return entries.flatMap(([key, value]) => leaves(value, `${path}/${key}`))
}

// What a translation keeps from its English sentence: the code words, the links and the number of strong words.
const kept = (text: string) => ({
  code: [...text.matchAll(/`([^`]+)`/g)].map((match) => match[1]),
  links: [...text.matchAll(/\]\(([^)\s]+)\)/g)].map((match) => match[1]),
  strong: [...text.matchAll(/\*\*[^*]+\*\*/g)].length,
})

const english = leaves(pageWords('en'))

const files = readdirSync(import.meta.dir).filter(
  (name) => /^strings\.pages\..+\.ts$/.test(name) && !name.endsWith('.test.ts'),
)

test('German, Spanish and Brazilian Portuguese have their page words', () => {
  expect(files).toContain('strings.pages.de.ts')
  expect(files).toContain('strings.pages.es.ts')
  expect(files).toContain('strings.pages.pt-br.ts')
})

describe.each(files)('%s', (name) => {
  const read = async () => leaves(((await import(`./${name}`)) as { page: PageWords }).page)

  test('has every sentence of the English page words, in the same order', async () => {
    expect((await read()).map(([path]) => path)).toEqual(english.map(([path]) => path))
  })

  test('keeps the code words, the links and the strong marks of each sentence', async () => {
    const translated = await read()
    for (const [index, [path, text]] of english.entries())
      expect(kept(translated[index]?.[1] ?? ''), path).toEqual(kept(text))
  })

  test('has no empty sentence and every one renders', async () => {
    const locale = name.split('.')[2] as Parameters<typeof inlineMarkup>[1]
    for (const [path, text] of [...english, ...(await read())]) {
      expect(text.trim(), path).not.toBe('')
      expect(() => inlineMarkup(text, locale, 'beta'), path).not.toThrow()
    }
  })
})
