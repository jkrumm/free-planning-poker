import { expect, test } from 'bun:test'
import { probe, PRODUCTION_ORIGIN, type Fetch } from './probe.ts'

const BETA = 'https://next.free-planning-poker.com'
const ROOM = '/room/482913'

const page = (path: string) =>
  `<html><head><title>T</title><meta name="description" content="D"><link rel="canonical" href="${PRODUCTION_ORIGIN}${path}"></head></html>`

const site: Record<string, string> = {
  '/': page('/'),
  '/guide': page('/guide'),
  [ROOM]: '<div id="root"></div><script src="/_room/a.js"></script>',
  '/robots.txt': `User-agent: *\nAllow: /\nDisallow: /_room/\nDisallow: /api/\n\nSitemap: ${PRODUCTION_ORIGIN}/sitemap-index.xml\n`,
  '/sitemap-index.xml': `<sitemapindex><sitemap><loc>${PRODUCTION_ORIGIN}/sitemap-0.xml</loc></sitemap></sitemapindex>`,
  '/sitemap-0.xml': `<urlset><url><loc>${PRODUCTION_ORIGIN}/guide</loc></url></urlset>`,
  '/llms.txt': '# Free Planning Poker\n',
  '/free-planning-poker.jpg': 'jpeg',
}

const moved: Record<string, string> = { '/en': '/', '/en/guide': '/guide' }

const serving =
  (
    pages: Record<string, string>,
    headers: Record<string, string> = { 'x-robots-tag': 'noindex' },
  ): Fetch =>
  (url) => {
    const { pathname } = new URL(url)
    const location = moved[pathname]
    if (location !== undefined)
      return Promise.resolve(new Response('', { status: 301, headers: { location } }))
    const body = pages[pathname]
    const answered = new Headers(headers)
    if (pathname.endsWith('.jpg')) answered.set('content-type', 'image/jpeg')
    return Promise.resolve(
      new Response(body ?? '', {
        status: body === undefined ? 404 : 200,
        headers: answered,
      }),
    )
  }

const failed = async (base: string, fetcher: Fetch) =>
  (await probe(base, ['/', '/guide'], ROOM, fetcher))
    .filter((check) => check.failures.length > 0)
    .map((check) => `${check.path}: ${check.failures.join('; ')}`)

test('a complete beta host passes', async () => {
  expect(await failed(BETA, serving(site))).toEqual([])
})

test('a removed v1 page fails with its path', async () => {
  const { '/guide': _gone, ...rest } = site
  expect(await failed(BETA, serving(rest))).toEqual(['/guide: answered 404, not 200'])
})

test('the beta host without noindex fails everywhere, another host does not ask for it', async () => {
  expect(await failed(BETA, serving(site, {}))).toHaveLength(8)
  expect(await failed('http://127.0.0.1:9', serving(site, {}))).toEqual([])
})

test('production with noindex on a page fails', async () => {
  expect(await failed(PRODUCTION_ORIGIN, serving(site))).toEqual([
    '/: X-Robots-Tag: noindex on production',
    '/guide: X-Robots-Tag: noindex on production',
  ])
})

test('a room without noindex on production fails', async () => {
  expect(await failed(PRODUCTION_ORIGIN, serving(site, {}))).toEqual([
    `${ROOM}: no X-Robots-Tag: noindex on production`,
  ])
})

test('a wrong canonical, an indexed room and a robots.txt that blocks the room fail', async () => {
  const broken = {
    ...site,
    '/guide': page('/guides'),
    '/robots.txt': `User-agent: *\nAllow: /\nDisallow: /room\n\nSitemap: ${PRODUCTION_ORIGIN}/sitemap-index.xml\n`,
    '/sitemap-0.xml': `<urlset><url><loc>${PRODUCTION_ORIGIN}${ROOM}</loc></url></urlset>`,
  }
  expect(await failed(BETA, serving(broken))).toEqual([
    `/guide: canonical is ${PRODUCTION_ORIGIN}/guides, not ${PRODUCTION_ORIGIN}/guide`,
    `/robots.txt: disallows ${ROOM}, so no crawler reads its noindex`,
    `/sitemap-0.xml: lists room addresses: ${ROOM}`,
  ])
})

test('a v1 address that is neither redirected nor served fails', async () => {
  const { '/free-planning-poker.jpg': _gone, ...rest } = site
  const fetcher: Fetch = (url, init) =>
    new URL(url).pathname === '/en'
      ? Promise.resolve(new Response('', { status: 404 }))
      : serving(rest)(url, init)
  expect(await failed(BETA, fetcher)).toEqual([
    '/en: answered 404, not 301 to /',
    '/free-planning-poker.jpg: answered 404, not 200',
  ])
})
