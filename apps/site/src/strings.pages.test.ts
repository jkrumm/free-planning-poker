import { expect, test } from 'bun:test'
import { inlineMarkup } from './lib/inline-markup.ts'
import { pageWords } from './strings.pages.ts'
import { page as german } from './strings.pages.de.ts'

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
const translated = leaves(german)

test('German has every sentence of the English page words, in the same order', () => {
  expect(translated.map(([path]) => path)).toEqual(english.map(([path]) => path))
})

test('German keeps the code words, the links and the strong marks of each sentence', () => {
  for (const [index, [path, text]] of english.entries())
    expect(kept(translated[index]?.[1] ?? ''), path).toEqual(kept(text))
})

test('no sentence is empty and every one renders', () => {
  for (const [path, text] of [...english, ...translated]) {
    expect(text.trim(), path).not.toBe('')
    expect(() => inlineMarkup(text, 'de', 'beta'), path).not.toThrow()
  }
})
