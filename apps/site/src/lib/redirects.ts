import { translatedLocales } from './content-index.ts'

/**
 * The addresses the site moves. /guides goes to the guide. Of v1's: v1 answered `/en` and everything under it as the English page, which is at
 * the root here. One rule per depth with `:placeholder` segments, never `/en/*`: Workers static assets match the raw path,
 * so a splat would turn `/en//host` into a redirect to another host, while a placeholder is one segment and never empty.
 */
/** Twice the depth of the site's deepest page; v1 had none below one segment (e2e/parity/urls.json). */
const DEPTH = 4

/** The `_redirects` file of a build, `<from> <to> <status>` per line; the first matching line wins. */
export function redirectsFile(): string {
  const rules = ['/en / 301', '/en/ / 301']
  // The guides had an index page; the guide lists them now, in each language.
  for (const prefix of ['', ...translatedLocales.map((locale) => `/${locale}`)])
    rules.push(`${prefix}/guides ${prefix}/guide 301`, `${prefix}/guides/ ${prefix}/guide 301`)
  for (let depth = 1; depth <= DEPTH; depth += 1) {
    const path = Array.from({ length: depth }, (_, index) => `/:p${index + 1}`).join('')
    rules.push(`/en${path} ${path} 301`, `/en${path}/ ${path} 301`)
  }
  return `${rules.join('\n')}\n`
}
