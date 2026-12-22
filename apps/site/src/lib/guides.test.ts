import { expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { guideClusters } from './entry-schema.ts'

// The real cluster pages the site builds, read from disk: a slug without a file is a link nobody can follow.
const dir = join(import.meta.dir, '..', 'content', 'guides')

test.each(guideClusters)('%s has its page, published', (id) => {
  const file = join(dir, `${id}.md`)
  expect(existsSync(file)).toBe(true)
  expect(readFileSync(file, 'utf8')).toMatch(/^draft: false$/m)
})

// Every language of the collection: the English file and one folder per translation.
const pages = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((name) =>
  name.endsWith('.md'),
)

test.each(pages)('%s links two to four glossary terms in its text', (page) => {
  const body = readFileSync(join(dir, page), 'utf8').split(/^---$/m).slice(2).join('')
  const terms = [...body.matchAll(/\]\(\/glossary\/([a-z-]+)\)/g)].map((match) => match[1] ?? '')
  expect(new Set(terms).size).toBeGreaterThanOrEqual(2)
  expect(terms.length).toBeLessThanOrEqual(4)
  for (const term of terms)
    expect(existsSync(join(dir, '..', 'glossary', `${term}.md`)), term).toBe(true)
})

test('every page in the collection is a named cluster', () => {
  const files = readdirSync(dir).filter((name) => name.endsWith('.md'))
  expect(files.map((name) => name.slice(0, -3)).toSorted()).toEqual([...guideClusters].toSorted())
})
