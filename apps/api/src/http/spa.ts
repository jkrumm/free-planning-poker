/**
 * The room app, served by the API that carries its server (docs/v9/ARCHITECTURE.md, Topology): `/room` and
 * `/room/*` answer the shell, `/_room/*` the built files. A hashed file never changes, so it is cached for good;
 * the shell names the current hashes, so it is never cached. The two icons answer at the origin root, for an install
 * that has no site beside it. The room links to
 * `/docs`, which the site serves and this image does not: where no edge takes it first, it redirects to the public site.
 * Everything else is not this module's.
 *
 * Text is compressed here, so an install with no compressing proxy in front sends it small. A hashed file is compressed
 * once, on the first request for it, and the bytes are kept.
 *
 * The shell carries the room's content policy: everything from this origin. Inline styles are allowed; of inline
 * scripts only the build's own run, each named by its hash.
 *
 * A chat reads a pasted room link's head and no script, so the shell names the room it is asked for: from the address
 * alone, never from a lookup, which would tell any stranger what a room is called.
 */
import { existsSync } from 'node:fs'
import { join, normalize, resolve, sep } from 'node:path'
import { promisify } from 'node:util'
import { brotliCompress, constants, gzip } from 'node:zlib'
import { parseV1Address } from '@fpp/room-core/types'

export type Spa = (request: Request) => Promise<Response | undefined>

const ASSET_PREFIX = '/_room/'
const SHELL = /^\/room(\/.*)?$/
const DOCS = /^\/docs(\/.*)?$/

/** The public site until the cutover; the release row moves it to the apex with every other such address. */
const PUBLIC_SITE = 'https://next.free-planning-poker.com'

/** The site's icons, which the image copies beside the shell (apps/api/Dockerfile). */
const ICONS = new Set(['/favicon.ico', '/favicon.svg'])

/** Vite's names carry a hash of the content: `index-DQEltZwA.js`. */
const HASHED = /-[A-Za-z0-9_-]{8,}\.[a-z0-9]+$/

const IMMUTABLE = 'public, max-age=31536000, immutable'

/** The built files worth compressing; pictures and fonts already are. */
const TEXT = /\.(js|css|html|svg|json)$/

type Encoding = 'br' | 'gzip'

const brotli = promisify(brotliCompress)
const deflate = promisify(gzip)

/** The encoding to answer in: brotli before gzip, none where the request takes neither or refuses it with `q=0`. */
function encodingOf(request: Request): Encoding | undefined {
  const accepted = (request.headers.get('accept-encoding') ?? '')
    .split(',')
    .map((part) => part.split(';').map((piece) => piece.trim().toLowerCase()))
    .filter(([, weight]) => !/^q=0(\.0*)?$/.test(weight ?? ''))
    .map(([name]) => name)
  return (['br', 'gzip'] as const).find((encoding) => accepted.includes(encoding))
}

/** Off the event loop. `quality` is brotli's: high for a file that is kept, low for a page made per request. */
function compress(data: Uint8Array | string, encoding: Encoding, quality: number) {
  return encoding === 'br'
    ? brotli(data, { params: { [constants.BROTLI_PARAM_QUALITY]: quality } })
    : deflate(data)
}

/** A body as it is sent: the headers say how it is encoded, and a HEAD says the same as its GET. */
function reply(
  request: Request,
  body: Uint8Array | string | Bun.BunFile,
  headers: Record<string, string>,
  encoding?: Encoding,
): Response {
  if (encoding !== undefined) {
    headers['content-encoding'] = encoding
    headers['content-length'] = String((body as Uint8Array).byteLength)
  }
  return new Response(
    request.method === 'HEAD' ? null : (body as Uint8Array<ArrayBuffer> | string),
    { headers },
  )
}

const notFound = () =>
  new Response('not found', { status: 404, headers: { 'cache-control': 'no-store' } })

/** A script tag without a `src`, and the code in it. */
const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g

/** The policy for one shell: its inline scripts by hash, read from the very text that is sent. */
function policyOf(html: string): string {
  const hashes = [...html.matchAll(INLINE_SCRIPT)].map(
    ([, code = '']) => `'sha256-${new Bun.CryptoHasher('sha256').update(code).digest('base64')}'`,
  )
  return [
    "default-src 'self'",
    ["script-src 'self'", ...hashes].join(' '),
    // React and the table set styles on elements.
    "style-src 'self' 'unsafe-inline'",
    // The stylesheet draws small pictures as data URLs.
    "img-src 'self' data:",
    "frame-ancestors 'none'",
  ].join('; ')
}

/** The name a room's address says, or undefined on a page that is no room's. */
function inviteOf(pathname: string): string | undefined {
  const address = safeDecode(pathname.slice('/room/'.length))
  const slug = address === undefined ? undefined : parseV1Address(address)
  if (slug === undefined) return undefined
  return /^\d+$/.test(slug) ? `Join room ${slug}` : `Join ${slug}`
}

/**
 * The shell for one address: its title and the preview's name the room, the preview's picture and the page's own address
 * are this origin's. The address is the path alone: a query is dropped, and a fragment never reaches a server. A title is
 * letters, digits and hyphens once it is parsed; it is escaped all the same, so a wider rule never opens a hole here.
 */
function shellFor(html: string, pathname: string, origin: string | undefined): string {
  const pictured = html
    .replace(
      /(<meta property="og:image" content=")(https:\/\/[^/"]+)/,
      (_, before: string, built: string) => before + Bun.escapeHTML(origin ?? built),
    )
    .replace(
      /(<meta property="og:url" content=")(https:\/\/[^/"]+)[^"]*/,
      (_, before: string, built: string) => before + Bun.escapeHTML((origin ?? built) + pathname),
    )
  const invite = inviteOf(pathname)
  if (invite === undefined) return pictured
  const title = Bun.escapeHTML(invite)
  return pictured
    .replace(/(<title>)[^<]*/, (_, before: string) => before + title)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, before: string) => before + title)
}

/** The built app in `dir` as a request handler, or undefined where no build is there; `origin` is where people reach it. */
export function createSpa(dir: string, origin?: string): Spa | undefined {
  // Absolute and without a trailing separator, whatever the operator wrote in ROOM_APP_DIR.
  const base = resolve(dir)
  const shell = join(base, 'index.html')
  if (!existsSync(shell)) return undefined
  const root = base + sep
  // By encoding and path; bounded by the files of the build, which never change under one process.
  const kept = new Map<string, Promise<Uint8Array>>()
  const compressedFile = (path: string, encoding: Encoding) => {
    const key = `${encoding} ${path}`
    const found = kept.get(key)
    if (found !== undefined) return found
    const made = Bun.file(path)
      .bytes()
      .then((data) => compress(data, encoding, 9))
    kept.set(key, made)
    // A read that failed is tried again on the next request.
    made.catch(() => kept.delete(key))
    return made
  }
  const serveFile = async (request: Request, path: string) => {
    const file = Bun.file(path)
    if (!(await file.exists())) return notFound()
    const hashed = HASHED.test(path)
    const headers: Record<string, string> = {
      'content-type': file.type,
      'cache-control': hashed ? IMMUTABLE : 'no-cache',
      'x-content-type-options': 'nosniff',
    }
    if (!hashed || !TEXT.test(path)) return reply(request, file, headers)
    headers['vary'] = 'accept-encoding'
    const encoding = encodingOf(request)
    if (encoding === undefined) return reply(request, file, headers)
    return reply(request, await compressedFile(path, encoding), headers, encoding)
  }
  return async (request) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return undefined
    const { pathname } = new URL(request.url)
    if (DOCS.test(pathname)) return Response.redirect(PUBLIC_SITE + pathname, 302)
    if (SHELL.test(pathname)) {
      const page = shellFor(await Bun.file(shell).text(), pathname, origin)
      const headers = {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-cache',
        'content-security-policy': policyOf(page),
        'referrer-policy': 'no-referrer',
        'x-content-type-options': 'nosniff',
        vary: 'accept-encoding',
      }
      const encoding = encodingOf(request)
      if (encoding === undefined) return reply(request, page, headers)
      return reply(request, await compress(page, encoding, 4), headers, encoding)
    }
    if (ICONS.has(pathname)) return serveFile(request, join(base, pathname))
    if (!pathname.startsWith(ASSET_PREFIX)) return undefined
    const name = safeDecode(pathname.slice(ASSET_PREFIX.length))
    if (name === undefined) return notFound()
    const path = normalize(join(base, name))
    if (!path.startsWith(root)) return notFound()
    return serveFile(request, path)
  }
}

/** The decoded path, or undefined for a bad escape or a null byte (no file has either). */
function safeDecode(text: string): string | undefined {
  try {
    const decoded = decodeURIComponent(text)
    return decoded.includes('\0') ? undefined : decoded
  } catch {
    return undefined
  }
}
