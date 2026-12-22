/**
 * A class of a stylesheet module is local to its file: a rule that names a class of another module matches nothing, and nothing
 * says so. So every class the chapter pages' stylesheets name is one their markup takes from that same file.
 */
import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const SRC = join(import.meta.dir, '..')
const read = (path: string) => readFileSync(join(SRC, path), 'utf8')

test.each([
  [
    'components/chapter-frame.module.css',
    [
      ['components/guide/chapters.astro', 'f'],
      ['pages/how-it-is-built.astro', 'g'],
    ],
  ],
  ['components/guide/chapters.module.css', [['components/guide/chapters.astro', 's']]],
  ['components/story/story.module.css', [['pages/how-it-is-built.astro', 's']]],
  ['components/story/panes.module.css', [['components/story/panes.tsx', 's']]],
  ['components/story/simulator.module.css', [['components/story/simulator.tsx', 's']]],
  ['components/story/swap.module.css', [['components/story/swap.tsx', 's']]],
] as const)('every class of %s is taken from it', (sheet, users) => {
  const css = read(sheet).replaceAll(/\/\*[\s\S]*?\*\//g, '')
  const named = new Set([...css.matchAll(/\.([a-z][\w-]*)/gi)].map((match) => match[1]))
  const taken = new Set(
    users.flatMap(([file, name]) =>
      [...read(file).matchAll(new RegExp(`\\b${name}\\.([a-z][\\w-]*)`, 'gi'))].map(
        (match) => match[1],
      ),
    ),
  )
  expect([...named].filter((name) => !taken.has(name))).toEqual([])
})
