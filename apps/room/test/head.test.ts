/**
 * What a pasted room link unfurls as. The shell is one static file for every /room/* address (apps/api/src/http/spa.ts), so
 * its head carries the preview tags, whose title and origin the API writes per address; a crawler reads no script. The site origin is spelled out because the room may not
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

test('no og:url: every room has its own address and the access code stays in the fragment', () => {
  expect(content('property', 'og:url')).toBeUndefined()
})

test('the title stays for the runtime to replace', () => {
  expect(html).toContain('<title>Free Planning Poker</title>')
})
