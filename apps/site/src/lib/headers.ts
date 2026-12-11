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

/**
 * The paths that never reach this Worker (docs/shipping.md, Site: the room, its assets and the API belong to other apps) and
 * the lab. A link to one would be fetched on a hover for a page the Worker cannot answer, and a room link would
 * start a request the room counts.
 */
const otherApps = ['/room*', '/_room/*', '/api/*', '/lab*'] as const

/**
 * The speculation rules of the beta build: same-origin pages are prefetched at moderate eagerness (a hover, a touch on a
 * phone), never prerendered, so a click lands on a page the browser already has and a prerender counts no visit. Links
 * to a file (a path with a dot) and to the other apps stay out. basalt-ui's `speculation: 'prefetch'` writes the same
 * rules with no way to exclude a path; this file is the seam until its option takes a list (basalt-ui issue_6965).
 */
export function speculationRules(): string {
  const rules = {
    prefetch: [
      {
        where: {
          and: [
            { href_matches: '/*' },
            ...[...otherApps, '/*.*'].map((pattern) => ({ not: { href_matches: pattern } })),
          ],
        },
        eagerness: 'moderate',
      },
    ],
  }
  return `${JSON.stringify(rules, null, 2)}\n`
}

/**
 * The rules of a build, one path each. The beta host is kept out of search on every path. Production keeps its pages in
 * search, and keeps its Markdown twins and llms.txt out: a twin repeats its page, and a text file cannot carry the
 * canonical link element that would say so (docs/v9/research/r29, checks 13 and 15).
 */
function rulesOf(target: Target): [path: string, headers: Record<string, string>][] {
  if (target === 'beta')
    return [
      ['/*', { ...securityHeaders, ...noindex, ...speculation }],
      // Chrome ignores a rules file served as anything else.
      [`/${speculationFile}`, { 'Content-Type': 'application/speculationrules+json' }],
    ]
  return [
    ['/*', securityHeaders],
    ['/*.md', noindex],
    ['/llms.txt', noindex],
  ]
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
