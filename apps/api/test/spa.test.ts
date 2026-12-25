/**
 * The API serves the room app (docs/v9/ARCHITECTURE.md, Topology): the shell at `/room` and `/room/<slug>`, never
 * cached; hashed files under `/_room/`, cached for good; nothing outside the build. A fixture build stands in for
 * `apps/room/dist`, so the test needs no build and no database.
 */
import { afterAll, beforeAll, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { freePort } from 'basalt-server/test'
import { createSpa } from '../src/http/spa.ts'
import { startServer, type Started } from './contract/harness.ts'

const INLINE = 'window.frame = 1'
const hashOf = (code: string) =>
  `'sha256-${new Bun.CryptoHasher('sha256').update(code).digest('base64')}'`
// The build's import map (chunkImportMap, apps/room/vite.config.ts): refused by the policy, no chunk finds another.
const IMPORT_MAP = '{"imports":{"/_room/assets/a-Key12345.js":"/_room/assets/a-AbCd1234.js"}}'
const POLICY = [
  "default-src 'self'",
  `script-src 'self' ${hashOf(IMPORT_MAP)} ${hashOf(INLINE)}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "frame-ancestors 'none'",
].join('; ')
const SHELL =
  '<!doctype html><title>Free Planning Poker</title><meta property="og:title" content="Planning poker room" /><meta property="og:image" content="https://free-planning-poker.com/_room/link-preview.png" /><script type="importmap">' +
  IMPORT_MAP +
  '</script><script type="module" src="/_room/assets/index-AbCd1234.js"></script><script>' +
  INLINE +
  '</script>'
const ORIGIN = 'https://rooms.example.com'
const titled = (title: string) =>
  SHELL.replace('<title>Free Planning Poker', () => `<title>${title}`)
    .replace('content="Planning poker room"', () => `content="${title}"`)
    .replace('https://free-planning-poker.com', ORIGIN)
let dir = ''
let server: Started
let base = ''

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'fpp-room-'))
  mkdirSync(join(dir, 'assets'))
  writeFileSync(join(dir, 'index.html'), SHELL)
  writeFileSync(join(dir, 'assets', 'index-AbCd1234.js'), 'export const room = 1')
  writeFileSync(join(dir, 'sw.js'), 'self.skipWaiting()')
  writeFileSync(join(dir, '..secret'), 'no')
  writeFileSync(join(dir, 'favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>')
  writeFileSync(join(dir, 'favicon.ico'), 'ico')
  // A trailing separator in the directory, as an operator may write it, serves as well.
  const spa = createSpa(`${dir}/`, ORIGIN)
  if (spa === undefined) throw new Error('the fixture build has no shell')
  const port = await freePort()
  server = await startServer('bun', port, { spa })
  base = `http://127.0.0.1:${port}`
})

afterAll(async () => {
  await server.stop()
  rmSync(dir, { recursive: true, force: true })
})

test('a room address answers the shell, which is never cached', async () => {
  const untitled = SHELL.replace('https://free-planning-poker.com', ORIGIN)
  const pages = {
    '/room': untitled,
    '/room/': untitled,
    '/room/new': untitled,
    '/room/abc': titled('Join abc'),
    '/room/team-alpha?embed=1': titled('Join team-alpha'),
  }
  for (const [path, page] of Object.entries(pages)) {
    const response = await fetch(base + path)
    expect(response.status).toBe(200)
    expect(response.headers.get('cache-control')).toBe('no-cache')
    expect(response.headers.get('content-type')).toContain('text/html')
    // Everything from the own origin; an inline script of the shell runs by its hash, no other does.
    expect(response.headers.get('content-security-policy')).toBe(POLICY)
    // The room's address is its path: no request the page makes carries it as a Referer.
    expect(response.headers.get('referrer-policy')).toBe('no-referrer')
    expect(await response.text()).toBe(page)
  }
})

test('a room link names its room in the preview, from the address alone', async () => {
  const page = async (path: string) => (await fetch(base + path)).text()
  expect(await page('/room/482913')).toBe(titled('Join room 482913'))
  // As the room itself reads an address: in lower case, a v1 one mapped.
  expect(await page('/room/Team-Alpha')).toBe(titled('Join team-alpha'))
  expect(await page('/room/Caf%C3%A9%20Berlin')).toBe(titled('Join cafe-berlin'))
})

test('nothing of a hostile address reaches the page', async () => {
  const hostile = [
    '"><script>alert(1)</script>',
    '"onload="alert(1)',
    "$&$`$'",
    '</title><img src=x>',
    'a&b<c>"d\'e',
    '\u202Eevil',
  ]
  for (const text of hostile) {
    const response = await fetch(`${base}/room/${encodeURIComponent(text)}`)
    const page = await response.text()
    const [title, ...rest] = [...page.matchAll(/<title>([^<]*)<\/title>/g)].map((match) => match[1])
    expect(rest).toEqual([])
    expect(title).toMatch(/^(Free Planning Poker|Join [a-z0-9-]{3,30})$/)
    expect(page.match(/<script/g)).toHaveLength(3)
    expect(page).not.toContain('<img')
    expect(page.length).toBeLessThan(SHELL.length + 100)
  }
  // A broken escape is the plain page, not an error.
  expect((await fetch(`${base}/room/%E0%A4%A`)).status).toBe(200)
})

test('a hashed file is cached as immutable, a file without a hash is not', async () => {
  const hashed = await fetch(`${base}/_room/assets/index-AbCd1234.js`)
  expect(hashed.status).toBe(200)
  expect(hashed.headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
  expect(hashed.headers.get('content-type')).toContain('javascript')
  expect(await hashed.text()).toBe('export const room = 1')
  const plain = await fetch(`${base}/_room/sw.js`)
  expect(plain.status).toBe(200)
  expect(plain.headers.get('cache-control')).toBe('no-cache')
})

test('a file the build does not hold is a 404, and nothing outside the build is served', async () => {
  expect((await fetch(`${base}/_room/assets/missing-AbCd1234.js`)).status).toBe(404)
  expect((await fetch(`${base}/_room/%2e%2e/%2e%2e/etc/hosts`)).status).toBe(404)
  expect((await fetch(`${base}/_room/..%2fsecret`)).status).toBe(404)
  expect((await fetch(`${base}/_room/%00`)).status).toBe(404)
  expect((await fetch(`${base}/_room/%E0%A4%A`)).status).toBe(404)
})

test('the two icons answer at the origin root, as images that are not cached for good', async () => {
  for (const path of ['/favicon.svg', '/favicon.ico']) {
    const response = await fetch(base + path)
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toStartWith('image/')
    expect(response.headers.get('cache-control')).toBe('no-cache')
  }
})

test('the docs the room links to are on the public site, where an install with none of its own sends the reader', async () => {
  for (const path of ['/docs', '/docs/topics']) {
    const response = await fetch(base + path, { redirect: 'manual' })
    expect(response.status).toBe(302)
    expect(response.headers.get('location')).toBe(`https://next.free-planning-poker.com${path}`)
  }
  expect((await fetch(`${base}/docsy`, { redirect: 'manual' })).status).toBe(404)
})

test('other paths are left to the API, and a write to a room address is not the shell', async () => {
  expect((await fetch(`${base}/api/health`)).status).toBe(200)
  expect((await fetch(`${base}/roomy`)).status).toBe(404)
  const post = await fetch(`${base}/room/abc`, { method: 'POST' })
  expect(post.status).toBe(404)
})
