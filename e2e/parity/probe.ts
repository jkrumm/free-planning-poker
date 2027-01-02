/**
 * What `make parity` asks a host over HTTP (docs/v9/UX.md, The marketing site): every v1 path answers with its own
 * head, a room address answers with the room app and stays out of the indexes, the crawl files are served, and the beta
 * host keeps everything out of search engines. A production origin must let them read the site: every address of the
 * sitemap answers 200 without noindex, names itself as canonical and closes its hreflang set, and www moves to the bare
 * domain. On any host, robots.txt lets in every picture a page asked names as its og:image. No redirect is followed: a v1 URL keeps its path, except those of MOVED.
 */
export const PRODUCTION_ORIGIN = 'https://free-planning-poker.com'
const BETA_HOST = 'next.free-planning-poker.com'
const PRODUCTION_HOSTS = new Set(['free-planning-poker.com', 'www.free-planning-poker.com'])
const WWW_ORIGIN = 'https://www.free-planning-poker.com'
/** Sitemap pages asked at once. */
const BATCH = 8
/** Addresses v1 served that moved: each answers 301 to the page named. */
const MOVED = { '/en': '/', '/en/guide': '/guide' } as const
/** The picture every v1 link preview names. */
const PICTURE = '/free-planning-poker.jpg'

export type Check = { readonly path: string; readonly failures: readonly string[] }

export type Fetch = (url: string, init: RequestInit) => Promise<Response>

type Answer = { readonly status: number; readonly headers: Headers; readonly body: string }

const attribute = (tag: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`, 'i').exec(tag)?.[1]

const tags = (html: string, tag: string) =>
  [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>`, 'gi'))].map(([found]) => found)

const tagWith = (html: string, tag: string, name: string, value: string) =>
  tags(html, tag).find((found) => attribute(found, name) === value)

const canonicalOf = (html: string) => {
  const canonical = tagWith(html, 'link', 'rel', 'canonical')
  return canonical && attribute(canonical, 'href')
}

const wrongCanonical = (html: string, expected: string) => {
  const href = canonicalOf(html)
  return href === expected ? [] : [`canonical is ${href ?? 'missing'}, not ${expected}`]
}

/** The hreflang set a page names: language to address. */
const alternatesOf = (html: string) =>
  new Map(
    tags(html, 'link')
      .filter((link) => attribute(link, 'rel') === 'alternate' && attribute(link, 'hreflang'))
      .map((link) => [attribute(link, 'hreflang')!, attribute(link, 'href') ?? '']),
  )

/** The reasons a search engine leaves a production page out: its header and its robots meta tag. */
function noindexOf({ headers, body }: Answer): string[] {
  const failures: string[] = []
  if (/noindex/i.test(headers.get('x-robots-tag') ?? ''))
    failures.push('X-Robots-Tag: noindex on production')
  const meta = tagWith(body, 'meta', 'name', 'robots')
  if (/noindex|\bnone\b/i.test((meta && attribute(meta, 'content')) ?? ''))
    failures.push('<meta name="robots"> noindex on production')
  return failures
}

const disallowed = (text: string) =>
  [...text.matchAll(/^disallow:[ \t]*(\S+)/gim)].map(([, path]) => path!)

/** The Disallow lines of the group every unnamed crawler falls to. */
function disallowedForAll(robots: string): string[] {
  return disallowed(
    robots.split(/\n\s*\n/).find((part) => /^user-agent:\s*\*\s*$/im.test(part)) ?? '',
  )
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
  const production = PRODUCTION_HOSTS.has(host)
  const checks: Check[] = []
  /** Every og:image a page asked names on this site: its path, and the first page that names it. */
  const pictured = new Map<string, string>()
  const notePicture = (page: string, html: string) => {
    const meta = tagWith(html, 'meta', 'property', 'og:image')
    const named = meta && attribute(meta, 'content')
    if (!named) return
    const url = new URL(named, origin)
    if (url.origin !== origin && url.origin !== PRODUCTION_ORIGIN) return
    if (!pictured.has(url.pathname)) pictured.set(url.pathname, page)
  }
  /** One line per address: a second look at it adds only what the first did not say. */
  const report = (path: string, failures: readonly string[]) => {
    const at = checks.findIndex((check) => check.path === path)
    if (at === -1) checks.push({ path, failures })
    else checks[at] = { path, failures: [...new Set([...checks[at]!.failures, ...failures])] }
  }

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
      if (answer.status === 200) notePicture(path, answer.body)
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
      failures.push(...wrongCanonical(body, `${PRODUCTION_ORIGIN}${path}`))
      if (production) failures.push(...noindexOf({ status, headers, body }))
    }
    report(path, failures)
  }

  for (const [path, to] of Object.entries(MOVED)) {
    const [{ status, headers }] = await ask(path)
    const location = headers.get('location')
    const isMoved =
      status === 301 && location !== null && new URL(location, origin).href === `${origin}${to}`
    report(
      path,
      isMoved ? [] : [`answered ${status}${location ? ` to ${location}` : ''}, not 301 to ${to}`],
    )
  }

  const [picture, pictureFailures] = await ask(PICTURE)
  const type = picture.headers.get('content-type')
  if (picture.status === 200 && type !== 'image/jpeg')
    pictureFailures.push(`served as ${type}, not image/jpeg`)
  report(PICTURE, pictureFailures)

  const [shell, shellFailures] = await ask(room)
  if (shell.status === 200 && !(shell.body.includes('id="root"') && shell.body.includes('/_room/')))
    shellFailures.push('not the room app (no #root with assets under /_room/)')
  // Crawlers read the room (robots.txt allows it) and keep it out of the index by this header; the beta host's is checked in ask.
  const roomNoindex = /noindex/i.test(shell.headers.get('x-robots-tag') ?? '')
  if (shell.status === 200 && production && !roomNoindex)
    shellFailures.push('no X-Robots-Tag: noindex on production')
  report(room, shellFailures)

  const [robots, robotsFailures] = await ask('/robots.txt')
  if (robots.status === 200) {
    if (disallowedForAll(robots.body).some((prefix) => room.startsWith(prefix)))
      robotsFailures.push(`disallows ${room}, so no crawler reads its noindex`)
    if (!robots.body.includes(`Sitemap: ${PRODUCTION_ORIGIN}/sitemap-index.xml`))
      robotsFailures.push('does not name /sitemap-index.xml')
  }
  report('/robots.txt', robotsFailures)

  const [index, indexFailures] = await ask('/sitemap-index.xml')
  const sitemaps = index.status === 200 ? locations(index.body) : []
  if (index.status === 200 && sitemaps.length === 0) indexFailures.push('lists no sitemap')
  report('/sitemap-index.xml', indexFailures)

  const pages = new Set<string>()
  for (const sitemap of sitemaps) {
    // The index names production addresses in every build: the same path is read from the probed host.
    const path = new URL(sitemap).pathname
    const [answer, failures] = await ask(path)
    const locs = locations(answer.body)
    for (const loc of locs) pages.add(loc)
    const listed = locs.map((loc) => new URL(loc).pathname)
    if (answer.status === 200 && listed.length === 0) failures.push('lists no page')
    const rooms = listed.filter((entry) => /^\/room(?:\/|$)/.test(entry))
    if (rooms.length > 0) failures.push(`lists room addresses: ${rooms.join(', ')}`)
    report(path, failures)
  }

  const [llms, llmsFailures] = await ask('/llms.txt')
  if (llms.status === 200 && !llms.body.startsWith('# ')) llmsFailures.push('is not an llms.txt')
  report('/llms.txt', llmsFailures)

  if (production) {
    await readPages([...pages])
    report(`${WWW_ORIGIN}/guide`, await moved(`${WWW_ORIGIN}/guide`, `${PRODUCTION_ORIGIN}/guide`))
  }

  // Last, when every page has been asked. A crawler of any group may fetch a preview, so no group may disallow it.
  if (robots.status === 200) {
    const prefixes = disallowed(robots.body)
    report(
      '/robots.txt',
      [...pictured]
        .filter(([path]) => prefixes.some((prefix) => path.startsWith(prefix)))
        .map(([path, page]) => `disallows ${path}, the og:image of ${page}`),
    )
  }

  return checks

  /** Every page of the sitemap, as a search engine finds it: readable, itself, and named back by its other languages. */
  async function readPages(listed: readonly string[]) {
    const asked = new Map<string, Promise<[Answer, string[]]>>()
    const page = (path: string) => {
      const found = asked.get(path) ?? ask(path)
      asked.set(path, found)
      return found
    }
    const check = async (loc: string) => {
      const path = new URL(loc).pathname
      const [answer, asking] = await page(path)
      const failures = [...asking]
      if (new URL(loc).origin !== PRODUCTION_ORIGIN) failures.push(`listed as ${loc}`)
      if (answer.status === 200) {
        failures.push(...noindexOf(answer), ...wrongCanonical(answer.body, loc))
        failures.push(...(await unclosed(loc, alternatesOf(answer.body), page)))
      }
      report(path, failures)
    }
    for (let at = 0; at < listed.length; at += BATCH)
      await Promise.all(listed.slice(at, at + BATCH).map(check))
  }

  /** What keeps the hreflang set of the page at `loc` open. A page in one language names none. */
  async function unclosed(
    loc: string,
    alternates: ReadonlyMap<string, string>,
    page: (path: string) => Promise<[Answer, string[]]>,
  ): Promise<string[]> {
    if (alternates.size === 0) return []
    const failures: string[] = []
    if (!alternates.has('x-default')) failures.push('hreflang has no x-default')
    const named = new Set(alternates.values())
    if (!named.has(loc)) failures.push('hreflang does not name the page itself')
    named.delete(loc)
    for (const sibling of named) {
      if (!sibling.startsWith(`${PRODUCTION_ORIGIN}/`)) {
        failures.push(`hreflang names ${sibling}, not on ${PRODUCTION_ORIGIN}`)
        continue
      }
      const [answer] = await page(new URL(sibling).pathname)
      if (answer.status !== 200)
        failures.push(`hreflang names ${sibling}, which answered ${answer.status}`)
      else if (![...alternatesOf(answer.body).values()].includes(loc))
        failures.push(`hreflang names ${sibling}, which does not name it back`)
    }
    return failures
  }

  /** `from` answers 301 to `to`. */
  async function moved(from: string, to: string): Promise<string[]> {
    try {
      const response = await fetcher(from, {
        redirect: 'manual',
        signal: AbortSignal.timeout(20_000),
      })
      const location = response.headers.get('location')
      return response.status === 301 && location === to
        ? []
        : [`answered ${response.status} to ${location ?? 'nowhere'}, not 301 to ${to}`]
    } catch (error) {
      return [`no answer: ${error instanceof Error ? error.message : String(error)}`]
    }
  }
}
