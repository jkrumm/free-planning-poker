/**
 * The probe over the real builds of apps/site (`make site`), served on a local port as the production origin: the beta
 * build in that place is the one mistake that takes the site out of every search engine.
 */
import { afterAll, expect, test } from 'bun:test'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { freePort } from 'basalt-server/test/node'
import { probe, PRODUCTION_ORIGIN, type Fetch } from './probe.ts'
import urls from './urls.json'

const ROOM = '/room/482913'
const servers: { stop: () => unknown }[] = []
afterAll(() => Promise.all(servers.map((server) => server.stop())))

/** The `_headers` rules of a build that match a path, as Workers static assets apply them: every match, `*` as a splat. */
function headersOf(file: string, path: string): Record<string, string> {
  const headers: Record<string, string> = {}
  let matches = false
  for (const line of file.split('\n')) {
    if (line.startsWith('/')) {
      const [head, tail] = line.split('*')
      matches = tail === undefined ? path === line : path.startsWith(head!) && path.endsWith(tail)
    } else if (matches && line.includes(':')) {
      const at = line.indexOf(':')
      headers[line.slice(0, at).trim()] = line.slice(at + 1).trim()
    }
  }
  return headers
}

/** The target of the first `_redirects` line that answers `path` with a 301, its `:placeholder` segments filled from the path. */
function redirectOf(file: string, path: string): string | undefined {
  const segments = path.split('/')
  for (const line of file.split('\n')) {
    const [from, to, status] = line.trim().split(/\s+/)
    if (from === undefined || to === undefined || status !== '301') continue
    const pattern = from.split('/')
    if (pattern.length !== segments.length) continue
    const values = new Map<string, string>()
    const matched = pattern.every((part, index) => {
      const segment = segments[index]!
      if (part.startsWith(':')) {
        values.set(part, segment)
        return segment.length > 0
      }
      return part === segment
    })
    if (matched) return to.replace(/:p\d+/g, (name) => values.get(name) ?? name)
  }
  return undefined
}

/** The build as the production origin: its files and headers, its redirects, a room shell in the API's place, and www moved. */
async function served(build: 'production' | 'beta' | 'published'): Promise<Fetch> {
  const root = join(import.meta.dir, '../../apps/site/dist', build)
  if (!existsSync(root)) throw new Error(`no build at ${root}: run make site`)
  const rules = readFileSync(join(root, '_headers'), 'utf8')
  const redirects = readFileSync(join(root, '_redirects'), 'utf8')
  const server = Bun.serve({
    port: await freePort(),
    hostname: '127.0.0.1',
    fetch(request) {
      const path = decodeURIComponent(new URL(request.url).pathname)
      if (request.headers.has('x-www')) return Response.redirect(`${PRODUCTION_ORIGIN}${path}`, 301)
      if (path.startsWith('/room/'))
        return new Response('<div id="root"></div><script src="/_room/a.js"></script>', {
          headers: { 'X-Robots-Tag': 'noindex' },
        })
      const file = [path === '/' ? '/index.html' : path, `${path}.html`]
        .map((name) => join(root, name))
        .find((name) => existsSync(name) && statSync(name).isFile())
      if (file) return new Response(Bun.file(file), { headers: headersOf(rules, path) })
      const location = redirectOf(redirects, path)
      return location === undefined
        ? new Response('', { status: 404 })
        : new Response('', { status: 301, headers: { location } })
    },
  })
  servers.push(server)
  return (url, init) => {
    const { hostname, pathname } = new URL(url)
    return fetch(new URL(pathname, server.url), {
      ...init,
      headers: hostname.startsWith('www.') ? { 'x-www': '1' } : {},
    })
  }
}

const failed = async (build: 'production' | 'beta' | 'published') =>
  (await probe(PRODUCTION_ORIGIN, urls, ROOM, await served(build))).filter(
    (check) => check.failures.length > 0,
  )

test('the production build passes as production', async () => {
  expect(await failed('production')).toEqual([])
}, 60_000)

test('the beta build in its place fails and names the noindex', async () => {
  const home = (await failed('beta')).find((check) => check.path === '/')
  expect(home?.failures).toContain('X-Robots-Tag: noindex on production')
}, 60_000)

// Production as it will be once every language is published (row la-open lifts the flags).
test('the production build with every language published passes, translations included', async () => {
  const root = join(import.meta.dir, '../../apps/site/dist/published')
  for (const locale of ['de', 'es', 'fr', 'zh', 'pt-br'])
    for (const page of [`${locale}.html`, `${locale}/guide.html`])
      expect(existsSync(join(root, page)), page).toBe(true)
  expect(readFileSync(join(root, 'sitemap-0.xml'), 'utf8')).toContain(
    'hreflang="pt-BR" href="https://free-planning-poker.com/pt-br/guide"',
  )
  expect(await failed('published')).toEqual([])
}, 60_000)
