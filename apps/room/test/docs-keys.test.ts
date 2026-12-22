/**
 * The documentation lists every key the room binds (apps/site/src/content/docs/rounds.md, "Keys"): the chords of the
 * source, the two basalt-ui's command palette binds itself, and in every language the same keys as in English.
 */
import { expect, test } from 'bun:test'
import { Glob } from 'bun'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const src = join(import.meta.dirname, '../src')
const docs = join(import.meta.dirname, '../../site/src/content/docs')

/** basalt-ui's CommandPalette binds these: the palette itself and the list of keys. */
const PALETTE_CHORDS = ['Mod+K', '?']

/** How the table writes a chord that is not typed as it is bound. */
const WRITTEN: Readonly<Record<string, readonly string[]>> = {
  'Mod+K': ['Cmd K', 'Ctrl K'],
  Escape: ['Esc'],
}

const bound = (): string[] =>
  [...new Glob('**/*.{ts,tsx}').scanSync(src)]
    .filter((file) => !file.includes('.test.'))
    .flatMap((file) =>
      [
        ...readFileSync(join(src, file), 'utf8').matchAll(
          /\b(?:chord: |bound\()'((?:\\.|[^'\\])+)'/g,
        ),
      ].map(([, chord]) => chord!.replaceAll('\\\\', '\\')),
    )

/** The first column of the page's last table, the one of the keys. */
const keyColumn = (language: string): string[] => {
  const page = readFileSync(join(docs, language, 'rounds.md'), 'utf8')
  const table = page.slice(page.lastIndexOf('\n## '))
  return table
    .split('\n')
    .filter((line) => line.startsWith('|'))
    .slice(2)
    .map((line) => line.split('|')[1]!.trim())
}

/** The keys a cell names in code, such as `X`. */
const coded = (cell: string): string[] => [...cell.matchAll(/`([^`]+)`/g)].map(([, key]) => key!)

test('rounds.md lists every key the room binds', () => {
  const listed = keyColumn('').flatMap((cell) => (coded(cell).length > 0 ? coded(cell) : [cell]))
  // The digits are one row: "a card's number".
  const expected = [...bound(), ...PALETTE_CHORDS]
    // A digit is typed as part of a card's number, the table's first row.
    .filter((chord) => !/^\d$/.test(chord))
    .flatMap((chord) => WRITTEN[chord] ?? [chord])
  const extra = listed.filter((key) => !/^\d$/.test(key) && !expected.includes(key))
  expect(expected.filter((key) => !listed.includes(key))).toEqual([])
  expect(extra).toEqual([])
})

test.each(['de', 'es', 'fr', 'zh', 'pt-br'])('the %s page lists the same keys', (language) => {
  const english = keyColumn('')
  const translated = keyColumn(language)
  expect(translated.length).toBe(english.length)
  // German writes Ctrl as Strg.
  const named = (cells: string[]) =>
    cells.flatMap(coded).map((key) => key.replace(/^Strg /, 'Ctrl '))
  expect(named(translated)).toEqual(named(english))
})
