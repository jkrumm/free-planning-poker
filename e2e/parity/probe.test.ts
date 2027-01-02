import { expect, test } from 'bun:test'
import { probe, PRODUCTION_ORIGIN, type Fetch } from './probe.ts'

const BETA = 'https://next.free-planning-poker.com'
const ROOM = '/room/482913'

const page = (path: string) =>
  `<html><head><title>T</title><meta name="description" content="D"><link rel="canonical" href="${PRODUCTION_ORIGIN}${path}"></head></html>`

const site: Record<string, string> = {
  '/': page('/'),
  '/guide': page('/guide'),
  [ROOM]: `<meta property="og:image" content="${BETA}/_room/link-preview.png"><div id="root"></div><script src="/_room/assets/a.js"></script>`,
  '/robots.txt': `User-agent: *\nAllow: /\nDisallow: /_room/assets/\nDisallow: /api/\n\nSitemap: ${PRODUCTION_ORIGIN}/sitemap-index.xml\n`,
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
    www = 301,
  ): Fetch =>
  (url) => {
    const { pathname, hostname } = new URL(url)
    if (hostname.startsWith('www.'))
      return Promise.resolve(
        new Response('', {
          status: www,
          headers: { location: url.replace('//www.', '//') },
        }),
      )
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

test('an og:image that robots.txt disallows fails, in whichever group it does', async () => {
  const blocked = {
    ...site,
    '/robots.txt': `User-agent: Slackbot\nDisallow: /_room/\n\n${site['/robots.txt']}`,
  }
  expect(await failed(BETA, serving(blocked))).toEqual([
    `/robots.txt: disallows /_room/link-preview.png, the og:image of ${ROOM}`,
  ])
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

/** A production host: only the room answers noindex. */
const production =
  (pages: Record<string, string>, www?: number): Fetch =>
  (url, init) =>
    serving(
      pages,
      new URL(url).pathname === ROOM ? { 'x-robots-tag': 'noindex' } : {},
      www,
    )(url, init)

/** A listed page in two languages, each naming the set it is given. */
const bilingual = (
  english: Record<string, string>,
  german: Record<string, string>,
  robots = 'index, follow',
) => {
  const inSet = (path: string, set: Record<string, string>) =>
    page(path).replace(
      '</head>',
      `<meta name="robots" content="${robots}">${Object.entries(set)
        .map(
          ([lang, to]) =>
            `<link rel="alternate" hreflang="${lang}" href="${PRODUCTION_ORIGIN}${to}">`,
        )
        .join('')}</head>`,
    )
  return {
    ...site,
    '/guide': inSet('/guide', english),
    '/de/guide': inSet('/de/guide', german),
    '/sitemap-0.xml': `<urlset>${['/guide', '/de/guide']
      .map((path) => `<url><loc>${PRODUCTION_ORIGIN}${path}</loc></url>`)
      .join('')}</urlset>`,
  }
}
const closed = { en: '/guide', de: '/de/guide', 'x-default': '/guide' }

test('a production host with closed hreflang sets and www moved passes', async () => {
  expect(await failed(PRODUCTION_ORIGIN, production(bilingual(closed, closed)))).toEqual([])
})

test('a sitemap page with a noindex meta tag, a foreign canonical or no answer fails', async () => {
  expect(
    await failed(PRODUCTION_ORIGIN, production(bilingual(closed, closed, 'noindex, nofollow'))),
  ).toEqual([
    '/guide: <meta name="robots"> noindex on production',
    '/de/guide: <meta name="robots"> noindex on production',
  ])
  const pages = bilingual({}, {})
  pages['/de/guide'] = page('/guide')
  expect(await failed(PRODUCTION_ORIGIN, production(pages))).toEqual([
    `/de/guide: canonical is ${PRODUCTION_ORIGIN}/guide, not ${PRODUCTION_ORIGIN}/de/guide`,
  ])
  const { '/de/guide': _gone, ...rest } = bilingual({}, {})
  expect(await failed(PRODUCTION_ORIGIN, production(rest))).toEqual([
    '/de/guide: answered 404, not 200',
  ])
})

test('an open hreflang set fails: no name back, no x-default, a sibling that is gone', async () => {
  const open = bilingual(closed, { de: '/de/guide', fr: '/fr/guide' })
  expect(await failed(PRODUCTION_ORIGIN, production(open))).toEqual([
    `/guide: hreflang names ${PRODUCTION_ORIGIN}/de/guide, which does not name it back`,
    `/de/guide: hreflang has no x-default; hreflang names ${PRODUCTION_ORIGIN}/fr/guide, which answered 404`,
  ])
})

test('www that does not answer 301 to the bare domain fails', async () => {
  expect(await failed(PRODUCTION_ORIGIN, production(site, 308))).toEqual([
    `https://www.free-planning-poker.com/guide: answered 308 to ${PRODUCTION_ORIGIN}/guide, not 301 to ${PRODUCTION_ORIGIN}/guide`,
  ])
})
