/**
 * What a pasted room link unfurls as. The shell is one static file for every /room/* address (apps/api/src/http/spa.ts), so
 * its head carries the preview tags, whose title, origin and own address the API writes per address; a crawler reads no script. The site origin is spelled out because the room may not
 * import the site (boundaries.toml); it names the production site, as apps/site/src/lib/site.ts does.
 */
import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const html = readFileSync(join(import.meta.dirname, '../index.html'), 'utf8')

const attribute = (tag: string, name: string): string | undefined =>
  new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1]

const metas = [...html.matchAll(/<meta\b[^>]*>/g)].map((match) => match[0])

const content = (key: 'name' | 'property', value: string): string | undefined => {
  const tag = metas.find((meta) => attribute(meta, key) === value)
  return tag === undefined ? undefined : attribute(tag, 'content')
}

test('the head carries every preview tag of a room link', () => {
  expect(content('name', 'description')).toBe('Join the room and vote. No sign-up.')
  expect(content('property', 'og:type')).toBe('website')
  expect(content('property', 'og:locale')).toBe('en_US')
  expect(content('property', 'og:site_name')).toBe('Free Planning Poker')
  expect(content('property', 'og:title')).toBe('Planning poker room | Free Planning Poker')
  expect(content('property', 'og:description')).toBe('Join the room and vote. No sign-up.')
  expect(content('property', 'og:image:width')).toBe('1200')
  expect(content('property', 'og:image:height')).toBe('630')
  expect(content('property', 'og:image:alt')?.length).toBeGreaterThan(0)
  expect(content('name', 'twitter:card')).toBe('summary_large_image')
})

test('og:image is an absolute address on the site origin, and the picture is in the build', () => {
  expect(existsSync(join(import.meta.dirname, '../public/link-preview.png'))).toBe(true)
  expect(content('property', 'og:image')).toBe(
    'https://free-planning-poker.com/_room/link-preview.png',
  )
})

test("og:url is one tag with no fragment or query, for the API to write the room's address into", () => {
  expect(metas.filter((meta) => attribute(meta, 'property') === 'og:url')).toHaveLength(1)
  expect(content('property', 'og:url')).toBe('https://free-planning-poker.com/room')
})

test('the title stays for the runtime to replace', () => {
  expect(html).toContain('<title>Free Planning Poker</title>')
})

/** What is painted before any file has come: inside #root, so the app's first screen takes its place. */
const frame = /<div id="root">([\s\S]*)<\/div>\s*<script type="module"/.exec(html)?.[1] ?? ''

test('the page draws the header bar and the join card before the app, without a word', () => {
  expect(frame).toContain('class="frame-bar"')
  expect(frame).toContain('class="frame-card"')
  expect(frame).toContain('aria-hidden="true"')
  // Shapes are plain boxes: an SVG, an image or a canvas is a first contentful paint, and the lab's simulated LCP then
  // counts every file that came before the first text (docs/v9/evidence/budgets.md, A frame that is no content).
  expect(frame).not.toMatch(/<(svg|img|canvas|video|picture)\b/)
  expect(html).not.toMatch(/\burl\(|gradient\(/)
  expect(
    frame
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<[^>]*>/g, '')
      .trim(),
  ).toBe('')
})

test('the drawn table has the colours of the real one in both schemes', () => {
  const tokens = readFileSync(join(import.meta.dirname, '../src/basalt.tokens.css'), 'utf8')
  for (const name of ['felt', 'rail'])
    for (const [, colour] of tokens.matchAll(
      new RegExp(`--basalt-table-${name}: (#[0-9a-f]+)`, 'g'),
    ))
      expect(html).toContain(colour!)
  expect(html).toContain("[data-theme='dark']")
  expect(html).toContain('prefers-color-scheme: dark')
})
