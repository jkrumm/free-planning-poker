/**
 * What `make parity` asks a host over HTTP (docs/v9/UX.md, The marketing site): every v1 path answers with its own
 * head, a room address answers with the room app and stays out of the indexes, the crawl files are served, and the beta
 * host keeps everything out of search engines. No redirect is followed: a v1 URL keeps its path, except those of MOVED.
 */
export const PRODUCTION_ORIGIN = 'https://free-planning-poker.com'
export const BETA_HOST = 'next.free-planning-poker.com'
const PRODUCTION_HOSTS = new Set(['free-planning-poker.com', 'www.free-planning-poker.com'])

/** Addresses v1 served that moved: each answers 301 to the page named. */
const MOVED = { '/en': '/', '/en/guide': '/guide' } as const
/** The picture every v1 link preview names. */
const PICTURE = '/free-planning-poker.jpg'

export type Check = { readonly path: string; readonly failures: readonly string[] }

export type Fetch = (url: string, init: RequestInit) => Promise<Response>

type Answer = { readonly status: number; readonly headers: Headers; readonly body: string }

const attribute = (tag: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`, 'i').exec(tag)?.[1]

const tagWith = (html: string, tag: string, name: string, value: string) =>
  [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'gi'))]
    .map(([found]) => found)
    .find((found) => attribute(found, name) === value)

/** The Disallow lines of the group every unnamed crawler falls to. */
function disallowedForAll(robots: string): string[] {
  const group = robots.split(/\n\s*\n/).find((part) => /^user-agent:\s*\*\s*$/im.test(part)) ?? ''
  return [...group.matchAll(/^disallow:\s*(\S+)/gim)].map(([, path]) => path!)
}

const locations = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc!)

export async function probe(
  base: string,
  paths: readonly string[],
  room: string,
  fetcher: Fetch = fetch,
): Promise<Check[]> {
  const origin = new URL(base).origin
  const host = new URL(base).hostname
  const checks: Check[] = []

  /** One address of the host: its answer, and the failures every address can have. */
  const ask = async (path: string): Promise<[Answer, string[]]> => {
    try {
      const response = await fetcher(`${origin}${path}`, {
        redirect: 'manual',
        signal: AbortSignal.timeout(20_000),
      })
      const answer = {
        status: response.status,
        headers: response.headers,
        body: await response.text(),
      }
      const failures = answer.status === 200 ? [] : [`answered ${answer.status}, not 200`]
      const robots = answer.headers.get('x-robots-tag') ?? ''
      if (host === BETA_HOST && !/noindex/i.test(robots))
        failures.push('no X-Robots-Tag: noindex on the beta host')
      return [answer, failures]
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error)
      return [{ status: 0, headers: new Headers(), body: '' }, [`no answer: ${reason}`]]
    }
  }

  for (const path of paths) {
    const [{ status, headers, body }, failures] = await ask(path)
    if (status === 200) {
      if (!/<title>\s*[^<\s][^<]*<\/title>/i.test(body)) failures.push('no title')
      const description = tagWith(body, 'meta', 'name', 'description')
      if (!(description && attribute(description, 'content'))) failures.push('no meta description')
      const canonical = tagWith(body, 'link', 'rel', 'canonical')
      const href = canonical && attribute(canonical, 'href')
      if (href !== `${PRODUCTION_ORIGIN}${path}`)
        failures.push(`canonical is ${href ?? 'missing'}, not ${PRODUCTION_ORIGIN}${path}`)
      if (PRODUCTION_HOSTS.has(host) && /noindex/i.test(headers.get('x-robots-tag') ?? ''))
        failures.push('X-Robots-Tag: noindex on production')
    }
    checks.push({ path, failures })
  }

  for (const [path, to] of Object.entries(MOVED)) {
    const [{ status, headers }] = await ask(path)
    const location = headers.get('location')
    const moved =
      status === 301 && location !== null && new URL(location, origin).href === `${origin}${to}`
    const failures = moved
      ? []
      : [`answered ${status}${location ? ` to ${location}` : ''}, not 301 to ${to}`]
    checks.push({ path, failures })
  }

  const [picture, pictureFailures] = await ask(PICTURE)
  const type = picture.headers.get('content-type')
  if (picture.status === 200 && type !== 'image/jpeg')
    pictureFailures.push(`served as ${type}, not image/jpeg`)
  checks.push({ path: PICTURE, failures: pictureFailures })

  const [shell, shellFailures] = await ask(room)
  if (shell.status === 200 && !(shell.body.includes('id="root"') && shell.body.includes('/_room/')))
    shellFailures.push('not the room app (no #root with assets under /_room/)')
  // Crawlers read the room (robots.txt allows it) and keep it out of the index by this header; the beta host's is checked in ask.
  const roomNoindex = /noindex/i.test(shell.headers.get('x-robots-tag') ?? '')
  if (shell.status === 200 && PRODUCTION_HOSTS.has(host) && !roomNoindex)
    shellFailures.push('no X-Robots-Tag: noindex on production')
  checks.push({ path: room, failures: shellFailures })

  const [robots, robotsFailures] = await ask('/robots.txt')
  if (robots.status === 200) {
    if (disallowedForAll(robots.body).some((prefix) => room.startsWith(prefix)))
      robotsFailures.push(`disallows ${room}, so no crawler reads its noindex`)
    if (!robots.body.includes(`Sitemap: ${PRODUCTION_ORIGIN}/sitemap-index.xml`))
      robotsFailures.push('does not name /sitemap-index.xml')
  }
  checks.push({ path: '/robots.txt', failures: robotsFailures })

  const [index, indexFailures] = await ask('/sitemap-index.xml')
  const sitemaps = index.status === 200 ? locations(index.body) : []
  if (index.status === 200 && sitemaps.length === 0) indexFailures.push('lists no sitemap')
  checks.push({ path: '/sitemap-index.xml', failures: indexFailures })

  for (const sitemap of sitemaps) {
    // The index names production addresses in every build: the same path is read from the probed host.
    const path = new URL(sitemap).pathname
    const [answer, failures] = await ask(path)
    const listed = locations(answer.body).map((loc) => new URL(loc).pathname)
    if (answer.status === 200 && listed.length === 0) failures.push('lists no page')
    const rooms = listed.filter((entry) => /^\/room(?:\/|$)/.test(entry))
    if (rooms.length > 0) failures.push(`lists room addresses: ${rooms.join(', ')}`)
    checks.push({ path, failures })
  }

  const [llms, llmsFailures] = await ask('/llms.txt')
  if (llms.status === 200 && !llms.body.startsWith('# ')) llmsFailures.push('is not an llms.txt')
  checks.push({ path: '/llms.txt', failures: llmsFailures })

  return checks
}
