import { expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const IMPORT = /from '(basalt-ui\/ui\/[\w-]+)'/g
const read = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((name) => /\.(tsx?|astro)$/.test(name) && !/\.test\./.test(name))
    .map((name) => readFileSync(join(dir, name), 'utf8'))

const subpaths = (sources: readonly string[]) =>
  new Set(sources.flatMap((text) => [...text.matchAll(IMPORT)].map((found) => found[1]!)))

// basaltAstro styles only the basalt-ui subpaths that files under the site's own src import: a part that
// packages/table draws on the landing page needs its subpath named here, or the page ships it unstyled.
test("every basalt-ui/ui part the landing page's table draws is imported by the site's own source", () => {
  const table = subpaths(read(join(import.meta.dir, '../../../../packages/table/src')))
  const site = subpaths(read(join(import.meta.dir, '..')))
  expect(table.size).toBeGreaterThan(0)
  expect([...table].filter((subpath) => !site.has(subpath))).toEqual([])
})
