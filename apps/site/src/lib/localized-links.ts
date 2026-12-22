/**
 * The links of a translated page, set on its built HTML so that the words and Markdown files keep English paths: a link
 * to a page the build holds in the page's language points at that page, and an English anchor becomes the id of the
 * translated heading in the same place. The language switch names its language (hreflang) and stays.
 */
import type { LandingLocale } from '../data/landing-languages.ts'
import { formerGuideAnchors } from './guide-chapters.ts'
import { localeOfPath, localePath, withoutLocale } from './translations.ts'

/**
 * The headings of an English page as its translations still have them, in order: the guide's chapters came first in English, and
 * the links to it name the earlier headings. Drop the guide once every language has the chapters.
 */
const EARLIER: Readonly<Record<string, readonly string[]>> = {
  '/guide': Object.keys(formerGuideAnchors),
}

/** The HTML of a built file ('de.html', 'de/guide.html'), undefined when the build has none. */
export type BuiltPage = (file: string) => string | undefined

const fileOf = (path: string) => (path === '/' ? 'index.html' : `${path.slice(1)}.html`)

const headingIds = (html: string) =>
  [...html.matchAll(/<h[1-6]\b[^>]*?\sid="([^"]*)"/g)].map((match) => match[1] ?? '')

const hasId = (html: string, id: string) => html.includes(` id="${id}"`)

/**
 * The anchor on the translated page that says what `anchor` says on the English one. An anchor the translated page has,
 * or that the English page does not take from a heading, stays.
 */
function translatedAnchor(
  anchor: string,
  english: string,
  translated: string,
  earlier: readonly string[] = [],
): string | undefined {
  if (hasId(translated, anchor)) return anchor
  const ids = earlier.includes(anchor) ? earlier : headingIds(english)
  const at = ids.indexOf(anchor)
  if (at === -1) return anchor
  const own = headingIds(translated)
  return own.length === ids.length ? own[at] : undefined
}

function localized(href: string, locale: LandingLocale, page: BuiltPage): string {
  if (!href.startsWith('/') || href.startsWith('//')) return href
  const [, path = '', query = '', anchor] = /^([^?#]*)(\?[^#]*)?(?:#(.*))?$/.exec(href) ?? []
  if (localeOfPath(path) !== 'en' && localeOfPath(path) !== locale) return href
  const english = withoutLocale(path)
  const own = localePath(locale, english)
  const translated = page(fileOf(own))
  if (translated === undefined) return href
  if (anchor === undefined) return own + query
  const source = page(fileOf(english))
  const id =
    source === undefined ? anchor : translatedAnchor(anchor, source, translated, EARLIER[english])
  if (id === undefined)
    throw new Error(`${own}#${anchor}: ${english} and ${own} have not the same headings`)
  return `${own}${query}#${id}`
}

export function localizeLinks(html: string, locale: LandingLocale, page: BuiltPage): string {
  return html.replace(/<a\s[^>]*>/g, (tag) =>
    tag.includes(' hreflang=')
      ? tag
      : tag.replace(
          /(\shref=")([^"]*)(")/,
          (_, open: string, href: string, close: string) =>
            open + localized(href, locale, page) + close,
        ),
  )
}
