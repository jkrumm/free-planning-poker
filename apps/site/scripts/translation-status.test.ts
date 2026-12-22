import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { mkdtemp, mkdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import {
  englishOnly,
  excepted,
  report,
  textLength,
  translationStatus,
} from './translation-status.ts'
import { translatedLocales } from '../src/lib/content-index.ts'

const entry = (published = '2026-11-01', body = 'See https://example.com/source.') =>
  `---\ntitle: A title\ndescription: A description.\npublished: ${published}\n---\n\n${body}\n`

const sentence = 'Ten words stand here so that a cut shows in the count. '
const long = entry('2026-11-01', `${sentence.repeat(10)}See https://example.com/source.`)
const cut = entry('2026-11-01', `${sentence.repeat(7)}See https://example.com/source.`)

let root: string

async function put(path: string, content = entry()) {
  const file = join(root, path)
  await mkdir(dirname(file), { recursive: true })
  await Bun.write(file, content)
}

beforeAll(async () => {
  root = await mkdtemp(join(tmpdir(), 'translation-status-'))
  await put('pillar/guide.md')
  await put('guides/decks.md')
  await put('docs/rounds.mdx')
  // The long guide, translated whole in Latin and Chinese script, then cut.
  await put('guides/large-rooms.md', long)
  await put('guides/de/large-rooms.md', long.replaceAll('Ten words', 'Zehn Wort'))
  await put('guides/es/large-rooms.md', cut)
  await put('guides/fr/large-rooms.md', long)
  await put('guides/zh/large-rooms.md', cut)
  // German is whole, its documentation page as .md beside an English .mdx.
  await put('pillar/de/guide.md')
  await put('guides/de/decks.md')
  await put('docs/de/rounds.md')
  // Spanish has one entry of three; French has all three, one of them drifted.
  await put('guides/es/decks.md')
  await put('pillar/fr/guide.md')
  await put('guides/fr/decks.md', entry('2026-11-02', 'No source here.'))
  await put('docs/fr/rounds.md')
})

afterAll(() => rm(root, { recursive: true, force: true }))

const run = (...args: string[]) => report(translationStatus(root), args)

describe('translation-status', () => {
  test('counts the English entries each language has a file for', () => {
    const { lines, code } = run()
    expect(lines.slice(0, 5)).toEqual([
      'de: 4 of 4',
      'es: 2 of 4',
      'fr: 4 of 4',
      'zh: 1 of 4',
      'pt-br: 0 of 4',
    ])
    expect(code).toBe(0)
  })

  test('names each page that stays in English with its reason, and the page exists', () => {
    expect(run().lines.slice(5)).toEqual([
      ...englishOnly.map(({ path, reason }) => `English only: ${path} (${reason})`),
      ...excepted.map(({ entry, reason }) => `Not checked: ${entry} (${reason})`),
    ])
    for (const { path } of englishOnly)
      expect(existsSync(join(import.meta.dir, '..', 'src', 'pages', `${path}.astro`))).toBe(true)
  })

  test('a whole language passes --complete', () => {
    expect(run('--complete', 'de')).toEqual({ lines: ['de: 4 of 4'], code: 0 })
  })

  test('a missing entry fails --complete and is named', () => {
    const { lines, code } = run('--complete', 'es')
    expect(code).toBe(1)
    expect(lines).toContain('missing: docs/rounds')
    expect(lines.join('\n')).not.toContain('pillar/guide')
  })

  test('a cut translation in Latin script fails --complete with its share of the English text', () => {
    const { lines, code } = run('--complete', 'es')
    expect(code).toBe(1)
    expect(lines.join('\n')).toMatch(/es\/guides\/large-rooms: \d\d % of the English text/)
  })

  test('a Chinese translation is shorter by its script, so its length is not measured', () => {
    expect(run('--complete', 'zh').lines.join('\n')).not.toContain('% of the English text')
  })

  test('a paragraph that starts with the word export is text', () => {
    const body = 'export the summary as CSV.'
    expect(textLength({ data: {}, body })).toBe(body.length)
  })

  test('the export lines of an .mdx file are not text', () => {
    const table = "export const rows = [\n  'a long string of the table',\n]\n\nSame words."
    expect(textLength({ data: { title: 'T' }, body: table })).toBe(
      textLength({ data: { title: 'T' }, body: 'Same words.' }),
    )
  })

  test('a drifted translation fails --complete with what drifted', () => {
    const { lines, code } = run('--complete', 'fr')
    expect(code).toBe(1)
    expect(lines.join('\n')).toContain('fr/guides/decks: published is')
    expect(lines.join('\n')).toContain('fr/guides/decks: the body lacks https://example.com/source')
  })

  test('an unknown language or argument is a usage error', () => {
    expect(run('--complete', 'ja').code).toBe(2)
    expect(run('--complete').code).toBe(2)
    expect(run('--all', 'de').code).toBe(2)
  })
})

test('the content of the site is whole in every language', () => {
  const statuses = translationStatus(join(import.meta.dir, '..', 'src', 'content'))
  for (const locale of translatedLocales)
    expect(report(statuses, ['--complete', locale]).lines.slice(1)).toEqual([])
})
