/**
 * The room app, served by the API that carries its server (docs/v9/ARCHITECTURE.md, Topology): `/room` and
 * `/room/*` answer the shell, `/_room/*` the built files. A hashed file never changes, so it is cached for good;
 * the shell names the current hashes, so it is never cached. The two icons answer at the origin root, for an install
 * that has no site beside it. The room links to
 * `/docs`, which the site serves and this image does not: where no edge takes it first, it redirects to the public site.
 * Everything else is not this module's.
 *
 * The shell carries the room's content policy: everything from this origin. Inline styles are allowed; of inline
 * scripts only the build's own run, each named by its hash.
 *
 * A chat reads a pasted room link's head and no script, so the shell names the room it is asked for: from the address
 * alone, never from a lookup, which would tell any stranger what a room is called.
 */
import { existsSync } from 'node:fs'
import { join, normalize, resolve, sep } from 'node:path'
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
 * The shell for one address: its title and the preview's name the room, the preview's picture is this origin's. An address
 * is letters, digits and hyphens once it is parsed; it is escaped all the same, so a wider rule never opens a hole here.
 */
function shellFor(html: string, pathname: string, origin: string | undefined): string {
  const pictured =
    origin === undefined
      ? html
      : html.replace(
          /(<meta property="og:image" content=")https:\/\/[^/"]+/,
          (_, before: string) => before + Bun.escapeHTML(origin),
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
  const serveFile = async (request: Request, path: string) => {
    const file = Bun.file(path)
    if (!(await file.exists())) return notFound()
    return new Response(request.method === 'HEAD' ? null : file, {
      headers: {
        'content-type': file.type,
        'cache-control': HASHED.test(path) ? IMMUTABLE : 'no-cache',
        'x-content-type-options': 'nosniff',
      },
    })
  }
  return async (request) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') return undefined
    const { pathname } = new URL(request.url)
    if (DOCS.test(pathname)) return Response.redirect(PUBLIC_SITE + pathname, 302)
    if (SHELL.test(pathname)) {
      const page = shellFor(await Bun.file(shell).text(), pathname, origin)
      return new Response(request.method === 'HEAD' ? null : page, {
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'no-cache',
          'content-security-policy': policyOf(page),
          'referrer-policy': 'no-referrer',
          'x-content-type-options': 'nosniff',
        },
      })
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
