import type { LandingLocale } from '../data/landing-languages.ts'
import { strings } from '../strings.en.ts'
import type { FrameWords } from '../strings.frame.ts'
import { canonicalPath } from './canonical.ts'
import { localePath, withoutLocale } from './translations.ts'

export type Crumb = { name: string; path: string }

/**
 * The trail of a page: Home, the section of a collection entry, the page itself. The home page has none. A path with
 * a second segment must start with a section (the only nested pages there are): another nesting needs a name for its
 * parent, so the build fails here and not with a crumb that links nowhere. Deeper entry ids skip the levels between,
 * because only the section has an index page. A translated page's trail has the same levels, named by `words` and
 * addressed in `locale`.
 */
export function breadcrumbs(
  pathname: string,
  pageName: string,
  words: Pick<FrameWords, 'breadcrumbHome' | 'sectionNames'> = strings,
  locale: LandingLocale = 'en',
): Crumb[] {
  const path = withoutLocale(canonicalPath(pathname))
  const sectionNames = words.sectionNames as Record<string, string | undefined>
  if (path === '/') return []
  const [first = '', ...rest] = path.split('/').filter(Boolean)
  const trail: Crumb[] = [{ name: words.breadcrumbHome, path: localePath(locale, '/') }]
  if (rest.length > 0) {
    const name = sectionNames[first]
    if (name === undefined) throw new Error(`${path}: no section named ${first} for its breadcrumb`)
    // The guides have no index page: their trail leads to the guide.
    trail.push({ name, path: localePath(locale, first === 'guides' ? '/guide' : `/${first}`) })
  }
  // A section's index page carries the section's name, the same one its entries' trails give it.
  const sectionName = rest.length === 0 ? sectionNames[first] : undefined
  trail.push({ name: sectionName ?? pageName, path: localePath(locale, path) })
  return trail
}
