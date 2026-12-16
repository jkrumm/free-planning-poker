import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { docsIndex } from '../strings.docs-index.ts'
import { inReadingOrder, neighbours } from './docs.ts'
import { parseFrontmatter } from './frontmatter.ts'

const docsDir = join(import.meta.dir, '../content/docs')
const featuresDir = join(import.meta.dir, '../../../room/src/features')

const pages = readdirSync(docsDir)
  .filter((name) => name.endsWith('.md'))
  .map((name) => ({
    id: name.slice(0, -'.md'.length),
    fields: parseFrontmatter(readFileSync(join(docsDir, name), 'utf8')).fields,
  }))

describe('the documentation covers the room', () => {
  const features = readdirSync(featuresDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .toSorted()

  test('every feature directory of the room has exactly one page, and no page names another', () => {
    const covered = pages.flatMap((page) => page.fields.feature ?? []).toSorted()
    expect(covered).toEqual(features)
  })

  test('the two pages that are no feature are there', () => {
    const ids = pages.map((page) => page.id)
    expect(ids).toContain('getting-started')
    expect(ids).toContain('table')
  })

  test('every page the index puts in a group exists', () => {
    const ids = new Set(pages.map((page) => page.id))
    const missing = docsIndex.groups.flatMap((group) => group.pages.filter((id) => !ids.has(id)))
    expect(missing).toEqual([])
  })

  test("every language's index has the groups and slugs of the English one", async () => {
    const srcDir = join(import.meta.dir, '..')
    const files = readdirSync(srcDir).filter((name) =>
      /^strings\.docs-index\.[a-z-]+\.ts$/.test(name),
    )
    expect(files.length).toBeGreaterThan(0)
    const shape = (index: {
      groups: readonly { id: string; icon: string; pages: readonly string[] }[]
    }) => index.groups.map(({ id, icon, pages }) => ({ id, icon, pages }))
    for (const name of files) {
      const { words } = (await import(join(srcDir, name))) as { words: typeof docsIndex }
      expect(shape(words), name).toEqual(shape(docsIndex))
    }
  })

  test('every page has a place of its own in the reading order', () => {
    const orders = pages.map((page) => page.fields.order)
    expect(orders).not.toContain(undefined)
    expect(new Set(orders).size).toBe(pages.length)
  })
})

describe('reading order', () => {
  const entry = (id: string, order: number) => ({ id, data: { order, title: id } })
  const ordered = inReadingOrder([entry('c', 3), entry('a', 1), entry('b', 2)])

  test('sorts by order', () => {
    expect(ordered.map((item) => item.id)).toEqual(['a', 'b', 'c'])
  })

  test('names the pages on both sides, and none beyond the ends', () => {
    expect(neighbours(ordered, 'b').previous?.id).toBe('a')
    expect(neighbours(ordered, 'b').next?.id).toBe('c')
    expect(neighbours(ordered, 'a').previous).toBeUndefined()
    expect(neighbours(ordered, 'c').next).toBeUndefined()
    expect(neighbours(ordered, 'x')).toEqual({ previous: undefined, next: undefined })
  })
})
