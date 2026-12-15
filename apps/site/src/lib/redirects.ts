/**
 * The paths the site answers with a permanent redirect: a path people and SEO tools try first, and the one it lives at.
 * Both builds write them: the beta host is the one the owner checks, production takes over at cutover.
 */
export const redirects: [from: string, to: string][] = [['/sitemap.xml', '/sitemap-index.xml']]

/** The `_redirects` file of a build: one `from to 301` line per redirect. Workers static assets apply it before `_headers`. */
export function redirectsFile(): string {
  return `${redirects.map(([from, to]) => `${from} ${to} 301`).join('\n')}\n`
}
