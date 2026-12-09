/**
 * What follows from the landing page's language list (data/landing-languages.ts): which addresses a build writes, which
 * versions are published, and the alternates a published version names. The draft rule is visibleEntries, as for the
 * collections.
 */
import { LANDING_LANGUAGES, type LandingLocale } from '../data/landing-languages.ts'
import { visibleEntries } from './drafts.ts'
import { siteOrigin } from './site.ts'
import type { Target } from './target.ts'

export type LandingLanguage = Omit<(typeof LANDING_LANGUAGES)[number], 'data'> & {
  data: { draft: boolean }
}

/** The list with the locales of `publish` (comma-separated) published. For the fixture builds of `make site` only. */
export function withPublished(publish: string | undefined): LandingLanguage[] {
  const named = new Set(publish?.split(',') ?? [])
  return LANDING_LANGUAGES.map((language) => ({
    ...language,
    data: { draft: language.data.draft && !named.has(language.locale) },
  }))
}

export const landingLanguages = withPublished(process.env.FPP_SITE_PUBLISH)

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
 * The Open Graph locales of the other published versions of the page at `path` (og:locale:alternate): the same versions
 * as alternatesOf names, without the page's own. Nothing for a page alternatesOf names nothing on.
 */
export function ogLocaleAlternatesOf(path: string, languages = landingLanguages): string[] {
  const published = publishedLanguages(languages)
  const own = published.find((language) => language.path === path)
  if (own === undefined) return []
  return published.filter((language) => language !== own).map((language) => language.ogLocale)
}

/**
 * The hreflang set of the page at `path`: every published version, itself included, and x-default on the English page.
 * Nothing for any other page, for a draft, or while English is the only published version.
 */
export function alternatesOf(path: string, languages = landingLanguages): Alternate[] {
  const published = publishedLanguages(languages)
  if (published.length < 2 || !published.some((language) => language.path === path)) return []
  const href = (at: string) => new URL(at, siteOrigin).href
  return [
    ...published.map((language) => ({ hreflang: language.tag, href: href(language.path) })),
    { hreflang: 'x-default', href: href('/') },
  ]
}
