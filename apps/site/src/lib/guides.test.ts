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

test('every page in the collection is a named cluster', () => {
  const files = readdirSync(dir).filter((name) => name.endsWith('.md'))
  expect(files.map((name) => name.slice(0, -3)).toSorted()).toEqual([...guideClusters].toSorted())
})
