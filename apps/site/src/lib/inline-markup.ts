/**
 * The sentences of the static pages (strings.pages.ts) hold links and code, which a plain string cannot, so a sentence is
 * written with three marks and every other character is text: a word between backticks is code, [text](href) is a link and
 * **text** is strong. The result is HTML for `set:html`: the text is escaped (&, < and >), so a mark is the only markup a sentence can
 * carry. An href is a site path (it goes through localizedHref, so a translated page links the page in its own language
 * where the build shows it), an anchor, an https address or a localhost address (the self-hosting page opens one); any other href is a mistake of the words and throws.
 */
import type { LandingLocale } from '../data/landing-languages.ts'
import type { Target } from './target.ts'
import { localizedHref } from './translations.ts'

const marks = /`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g

const escapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

const escape = (text: string) => text.replace(/[&<>]/g, (char) => escapes[char] ?? char)
const escapeAttribute = (text: string) => text.replace(/[&<>"']/g, (char) => escapes[char] ?? char)

function hrefOf(href: string, locale: LandingLocale, target: Target): string {
  if (href.startsWith('#') || href.startsWith('https://') || href.startsWith('http://localhost:'))
    return href
  if (href.startsWith('/') && !href.startsWith('//')) return localizedHref(locale, href, target)
  throw new Error(
    `a link in a page sentence is a site path, an anchor, an https or a localhost address: ${href}`,
  )
}

/** The HTML of a sentence with the three marks, for a page in `locale` of a build for `target`. */
export function inlineMarkup(text: string, locale: LandingLocale, target: Target): string {
  let html = ''
  let from = 0
  for (const match of text.matchAll(marks)) {
    html += escape(text.slice(from, match.index))
    from = match.index + match[0].length
    const [, code, label, href, strong] = match
    if (code !== undefined) html += `<code>${escape(code)}</code>`
    else if (label !== undefined && href !== undefined)
      html += `<a href="${escapeAttribute(hrefOf(href, locale, target))}">${escape(label)}</a>`
    else html += `<strong>${escape(strong ?? '')}</strong>`
  }
  return html + escape(text.slice(from))
}
