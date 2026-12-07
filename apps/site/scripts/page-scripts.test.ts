import { expect, test } from 'bun:test'
import { pageScripts } from './page-scripts.ts'

const nothing = () => undefined

test('inline scripts add up; data and an island are not counted', () => {
  const html = [
    '<script>a()</script>',
    '<script type="module">b()</script>',
    '<script type="application/ld+json">{"a":1}</script>',
    '<astro-island uid="1"><script>hidden()</script></astro-island>',
  ].join('')
  expect(pageScripts(html, nothing)).toBe('a()\nb()')
})

test('a script file of the build counts with its static imports, once', () => {
  const files: Record<string, string> = {
    '/_astro/page.js': 'import"./shared.js";import{x}from"./shared.js";import("./later.js")',
    '/_astro/shared.js': 'export const x=1',
    '/_astro/later.js': 'later()',
  }
  const html = '<script type="module" src="/_astro/page.js"></script>'
  expect(pageScripts(html, (path) => files[path])).toBe(
    `${files['/_astro/page.js']}\n${files['/_astro/shared.js']}`,
  )
})

test("Umami's tracker is not part of the build, so it is not counted", () => {
  expect(pageScripts('<script defer src="/api/u/p.js"></script>', nothing)).toBe('')
})
