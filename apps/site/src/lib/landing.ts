/**
 * What follows from the site's language list (data/landing-languages.ts): which addresses a build writes, which versions
 * are published, and the alternates a published page names. The draft rule is visibleEntries, as for the collections; the
 * switches and the page index are lib/translations.ts.
 */
import type { LandingLocale } from '../data/landing-languages.ts'
import { visibleEntries } from './drafts.ts'
import { siteOrigin } from './site.ts'
import type { Target } from './target.ts'
import {
  landingLanguages,
  localeOfPath,
  localePath,
  publishedLocales,
  readPageIndex,
  withoutLocale,
  type LandingLanguage,
  type PageIndex,
} from './translations.ts'

export { landingLanguages, withPublished, type LandingLanguage } from './translations.ts'

export function landingLanguage(
  locale: LandingLocale,
  languages = landingLanguages,
): LandingLanguage {
  const found = languages.find((language) => language.locale === locale)
  if (found === undefined) throw new Error(`no landing language ${locale}`)
  return found
}

/** The published versions: what production serves and what may be linked or listed. */
export const publishedLanguages = (languages = landingLanguages) =>
  visibleEntries(languages, 'production')

/** getStaticPaths of a translated page (`<locale>/[...index].astro`): its index, or no page for a draft in production. */
export function translatedPaths(
  locale: LandingLocale,
  target: Target,
  languages = landingLanguages,
) {
  return visibleEntries([landingLanguage(locale, languages)], target).map(() => ({
    params: { index: undefined },
  }))
}

export type Alternate = { hreflang: string; href: string }

/**
 * The hreflang set of the page at `path`: every published version of it (lib/translations.ts, publishedLocales), itself
 * included, and x-default on the English page. Nothing while fewer than two versions are published, for a page whose own
 * language is not among them, or when English is not.
 */
export function alternatesOf(
  path: string,
  languages = landingLanguages,
  index?: PageIndex,
): Alternate[] {
  // While no translation is published anywhere, no page reads the index.
  if (languages.filter((language) => !language.data.draft || !language.content.draft).length < 2)
    return []
  const page = withoutLocale(path)
  const locales = publishedLocales(page, index ?? readPageIndex(), languages)
  if (locales.length < 2 || !locales.includes('en') || !locales.includes(localeOfPath(path)))
    return []
  const href = (locale: LandingLocale) => new URL(localePath(locale, page), siteOrigin).href
  return [
    ...locales.map((locale) => ({
      hreflang: landingLanguage(locale, languages).tag,
      href: href(locale),
    })),
    { hreflang: 'x-default', href: href('en') },
  ]
}
