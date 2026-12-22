import { describe, expect, test } from 'bun:test'
import { LANDING_LANGUAGES } from './data/landing-languages.ts'
import { statsStrings, type StatsWords } from './strings.stats.en.ts'

type Node = string | readonly Node[] | { readonly [key: string]: Node }

/** Every sentence of a words object with the path to it, in document order. */
function leaves(node: Node, path = ''): [string, string][] {
  if (typeof node === 'string') return [[path, node]]
  const entries = Array.isArray(node)
    ? node.map((item, at) => [String(at), item] as const)
    : Object.entries(node)
  return entries.flatMap(([key, value]) => leaves(value, `${path}/${key}`))
}

const names = (text: string) => new Set([...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]))
const english = leaves(statsStrings)
const translated = LANDING_LANGUAGES.map(({ locale }) => locale).filter((locale) => locale !== 'en')

describe.each(translated)('the statistics words in %s', (locale) => {
  const read = async () =>
    leaves(((await import(`./strings.stats.${locale}.ts`)) as { stats: StatsWords }).stats)

  test('hold every sentence of the English ones, none empty', async () => {
    const own = await read()
    expect(new Set(own.map(([path]) => path))).toEqual(new Set(english.map(([path]) => path)))
    expect(own.filter(([, text]) => text.trim() === '')).toEqual([])
  })

  test('take the same values in every sentence', async () => {
    const own = new Map(await read())
    for (const [path, text] of english)
      expect(names(own.get(path) ?? ''), path).toEqual(names(text))
  })
})
