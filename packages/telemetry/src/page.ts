/**
 * What a record says about the page it comes from, each from a closed set: the route pattern (never the path, which
 * holds a room's slug), the browser's family and major version, and the tab's build. The browser fills build and route;
 * the API reads the browser from the request's User-Agent, so no page carries a parser for it.
 */
const LANGUAGES = ['de', 'es', 'fr', 'zh', 'pt-br']
const PAGES = [
  'about',
  'analytics',
  'contact',
  'data',
  'guide',
  'how-it-is-built',
  'imprint',
  'privacy',
  'roadmap',
  'self-hosting',
]
const SECTIONS = ['blog', 'docs', 'glossary', 'guides', 'vs']

/** The path's pattern: a page's name, `:page` for an entry of a section, `:slug` for a room, else `other`. */
export function routeOf(pathname: string): string {
  const parts = pathname
    .replace(/\.html$/, '')
    .split('/')
    .filter(Boolean)
  const prefix = LANGUAGES.includes(parts[0] ?? '') ? '/:lang' : ''
  if (prefix !== '') parts.shift()
  const [head, ...tail] = parts
  if (head === undefined) return prefix || '/'
  if (head === 'room') return tail.length === 0 ? '/room' : '/room/:slug'
  if (SECTIONS.includes(head)) return `${prefix}/${head}${tail.length === 0 ? '' : '/:page'}`
  return tail.length === 0 && PAGES.includes(head) ? `${prefix}/${head}` : 'other'
}

/** Whether a value is one `routeOf` can return: the route is public, so the API keeps no other. */
export function isRoute(value: string): boolean {
  if (value === 'other' || value === '/room' || value === '/room/:slug') return true
  const rest = value.startsWith('/:lang') ? value.slice('/:lang'.length) || '/' : value
  if (rest === '/') return true
  const [root, head = '', entry, ...more] = rest.split('/')
  // A leading slash and nothing before it: `<slug>/guide` is a path, not a page.
  if (root !== '' || more.length > 0) return false
  return SECTIONS.includes(head)
    ? entry === undefined || entry === ':page'
    : PAGES.includes(head) && entry === undefined
}

/** A short commit hash. */
export const isBuild = (value: string): boolean => /^[0-9a-f]{7,12}$/.test(value)

export type BrowserFamily = 'chrome' | 'edge' | 'firefox' | 'opera' | 'safari' | 'samsung' | 'other'

// Order matters: Edge, Opera and Samsung's browser name Chrome too, and Chrome names Safari.
const BROWSERS: readonly (readonly [BrowserFamily, RegExp])[] = [
  ['edge', /\bEdg(?:e|A|iOS)?\/(\d{1,3})\./],
  ['opera', /\bOPR\/(\d{1,3})\./],
  ['samsung', /\bSamsungBrowser\/(\d{1,3})\./],
  ['firefox', /\b(?:Firefox|FxiOS)\/(\d{1,3})\./],
  ['chrome', /(?:Chrome|CriOS)\/(\d{1,3})\./],
  ['safari', /\bVersion\/(\d{1,3})\..*Safari\//],
]

export function browserOf(userAgent: string): {
  readonly family: BrowserFamily
  readonly major?: number
} {
  for (const [family, pattern] of BROWSERS) {
    const major = pattern.exec(userAgent)?.[1]
    if (major !== undefined) return { family, major: Number(major) }
  }
  return { family: 'other' }
}
