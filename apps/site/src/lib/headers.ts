import type { Target } from './target.ts'

/**
 * The security headers Traefik's `security-headers` middleware sets on the API's route of the beta host (vps
 * `traefik/dynamic/middlewares.yml`), so a path the Worker serves and a path the API serves answer with the same ones. Read off
 * `/api/health` on 2026-11-22; change both together.
 */
export const securityHeaders = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
} as const

const noindex = { 'X-Robots-Tag': 'noindex' } as const

/** Where the browser reads the rules, and the file that holds them: the name the `Speculation-Rules` header points at. */
export const speculationFile = 'speculationrules.json'

const speculation = { 'Speculation-Rules': `"/${speculationFile}"` } as const

type Rule = [path: string, headers: Record<string, string>]

/** Astro names each file of a build by its content hash: the name changes with the bytes, so a browser may keep one for a year. */
const immutable = { 'Cache-Control': 'public, max-age=31536000, immutable' } as const

/**
 * The rules of a build, one path each. Both builds send the speculation rules on every path, so a visitor's next page is
 * prefetched in production as on beta, and the rules leave the room out. The beta host is kept out of search on every path.
 * Production keeps its pages in search, and keeps its Markdown twins and llms.txt out: a twin repeats its page, and a text
 * file cannot carry the canonical link element that would say so (docs/v9/research/r29, checks 13 and 15).
 */
function rulesOf(target: Target): Rule[] {
  const beta = target === 'beta'
  const rules: Rule[] = [
    ['/*', { ...securityHeaders, ...(beta ? noindex : {}), ...speculation }],
    // Chrome ignores a rules file served as anything else.
    [`/${speculationFile}`, { 'Content-Type': 'application/speculationrules+json' }],
    ['/_astro/*', immutable],
  ]
  return beta ? rules : [...rules, ['/*.md', noindex], ['/llms.txt', noindex]]
}

/**
 * The `_headers` file of a build. Workers static assets apply every matching rule to each file they serve, the 404 page
 * included, and never to a response made by Worker code; this Worker has none (docs/shipping.md, Site). The splat of a
 * path is the only wildcard it takes, and Cloudflare's own example writes `/*.jpg`.
 */
export function headersFile(target: Target): string {
  const lines = rulesOf(target).flatMap(([path, headers]) => [
    path,
    ...Object.entries(headers).map(([name, value]) => `  ${name}: ${value}`),
  ])
  return `${lines.join('\n')}\n`
}
