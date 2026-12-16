import { expect, test } from 'bun:test'
import { outsideIslands, pageScripts } from './page-scripts.ts'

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

test('what the page passes into an island counts, a nested island inside it does not', () => {
  const html = [
    '<h1>a</h1>',
    '<astro-island uid="1" props="{}"><div class="own">own<astro-slot><p>before</p>',
    '<astro-island uid="2"><b>shot</b><astro-slot><i>inner slot</i></astro-slot></astro-island>',
    '<p>after</p></astro-slot>own</div></astro-island>',
    '<p>z</p>',
  ].join('')
  expect(outsideIslands(html)).toBe('<h1>a</h1><p>before</p><i>inner slot</i><p>after</p><p>z</p>')
})
