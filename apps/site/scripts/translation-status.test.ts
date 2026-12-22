import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { mkdtemp, mkdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { englishOnly, report, translationStatus } from './translation-status.ts'

const entry = (published = '2026-11-01', body = 'See https://example.com/source.') =>
  `---\ntitle: A title\ndescription: A description.\npublished: ${published}\n---\n\n${body}\n`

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
      'de: 3 of 3',
      'es: 1 of 3',
      'fr: 3 of 3',
      'zh: 0 of 3',
      'pt-br: 0 of 3',
    ])
    expect(code).toBe(0)
  })

  test('names each page that stays in English with its reason, and the page exists', () => {
    expect(run().lines.slice(5)).toEqual(
      englishOnly.map(({ path, reason }) => `English only: ${path} (${reason})`),
    )
    for (const { path } of englishOnly)
      expect(existsSync(join(import.meta.dir, '..', 'src', 'pages', `${path}.astro`))).toBe(true)
  })

  test('a whole language passes --complete', () => {
    expect(run('--complete', 'de')).toEqual({ lines: ['de: 3 of 3'], code: 0 })
  })

  test('a missing entry fails --complete and is named', () => {
    const { lines, code } = run('--complete', 'es')
    expect(code).toBe(1)
    expect(lines).toContain('missing: docs/rounds')
    expect(lines).toContain('missing: pillar/guide')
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
