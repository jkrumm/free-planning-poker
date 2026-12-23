import type { SiteLink, SiteLinkGroup, SiteNavItem, SiteNavMenu } from 'basalt-ui/static'
import type { LandingLocale } from '../data/landing-languages.ts'
import { strings, type ChromeStrings } from '../strings.en.ts'
import type { Target } from './target.ts'
import {
  landingLanguages,
  localePath,
  localizedHref,
  readPageIndex,
  shownLocales,
  withoutLocale,
  type LandingLanguage,
  type PageIndex,
} from './translations.ts'

/** What this build shows: each of these has a page only while its collection has an entry to show. */
export type Visible = { blog: boolean; docs: boolean; glossary: boolean; vs: boolean }

// Compared in the English form: a translated page whose section has no page in its language marks the English link.
function isCurrent(href: string, path: string): boolean {
  const [to, at] = [withoutLocale(href), withoutLocale(path)]
  return at === to || at.startsWith(`${to}/`)
}

const link = (page: { text: string; href: string }, path?: string): SiteLink => ({
  href: page.href,
  label: page.text,
  ...(path !== undefined && isCurrent(page.href, path) ? { current: true } : {}),
})

/** A link to a page of this site: in `locale` where that page exists and the build shows it, else the English one. */
const pageLink =
  (locale: LandingLocale, target: Target, index?: PageIndex) =>
  (page: { text: string; href: string }, path?: string) =>
    link({ text: page.text, href: localizedHref(locale, page.href, target, index) }, path)

/** The header's items in order, the current page marked. The blog and the docs appear once the build shows one. */
export function headerLinks(
  visible: Visible,
  path: string,
  words: ChromeStrings = strings,
  locale: LandingLocale = 'en',
  target: Target = 'production',
  index?: PageIndex,
): SiteNavItem[] {
  const { pages } = words
  const local = pageLink(locale, target, index)
  return [
    local(pages.guide, path),
    ...(visible.docs ? [local(pages.docs, path)] : []),
    local(pages.analytics, path),
    local(pages.roadmap, path),
    ...(visible.blog ? [local(words.blog, path)] : []),
  ]
}

/**
 * The header's language menu: the versions of the page at `path` this build has, each by its own name, the current one
 * marked (which also opens the list in the phone menu). The item is the current language's code (EN, DE), so a visitor
 * who landed on the wrong one finds it without reading the page. A page in one language has no menu.
 */
export function languageMenu(
  path: string,
  locale: LandingLocale,
  target: Target,
  title: string,
  index: PageIndex = readPageIndex(),
  languages: readonly LandingLanguage[] = landingLanguages,
): SiteNavMenu | undefined {
  const page = withoutLocale(path)
  const shown = shownLocales(page, target, index, languages)
  if (shown.length < 2) return undefined
  const versions = languages.filter((language) => shown.includes(language.locale))
  const current = versions.find((language) => language.locale === locale)
  if (current === undefined) return undefined
  const entries = versions.map((language) => ({
    href: localePath(language.locale, page),
    label: language.name,
    lang: language.locale,
    hrefLang: language.locale,
    ...(language === current ? { current: true } : {}),
  }))
  // The code, not the name: the names are too wide for a bar that also holds the search and the start button.
  const code = current.locale.split('-')[0]!.toUpperCase()
  return { label: code, menu: [{ title, entries }] }
}

export interface StackPart {
  text: string
  href?: string
}

/** The footer's stack line: `template` split at {basalt} and {rollhook}, each replaced by its link, the words kept as text. */
export function builtWithParts(
  template: string,
  names: Record<'basalt' | 'rollhook', { text: string; href: string }>,
): StackPart[] {
  return template
    .split(/(\{basalt\}|\{rollhook\})/)
    .filter((token) => token !== '')
    .map((token) => {
      if (token === '{basalt}') return names.basalt
      if (token === '{rollhook}') return names.rollhook
      return { text: token }
    })
}

/** The footer's columns. The donation link is there only while `donation` is not empty. */
export function footerGroups(
  visible: Visible,
  donation: string,
  words: ChromeStrings = strings,
  locale: LandingLocale = 'en',
  target: Target = 'production',
  index?: PageIndex,
): SiteLinkGroup[] {
  const { pages } = words
  const local = pageLink(locale, target, index)
  return [
    {
      title: words.footerColumns.product,
      links: [
        local(pages.guide),
        ...(visible.docs ? [local(pages.docs)] : []),
        ...(visible.glossary ? [local(pages.glossary)] : []),
        local(pages.analytics),
        local(pages.roadmap),
        ...(visible.vs ? [local({ text: words.vs.indexTitle, href: words.vs.href })] : []),
        ...(visible.blog ? [local(words.blog)] : []),
      ],
    },
    {
      title: words.footerColumns.project,
      links: [
        local(pages.about),
        local(pages.built),
        local(pages.selfHosting),
        link(words.repository),
        local(pages.contact),
        ...(donation === '' ? [] : [link({ text: words.donation.text, href: donation })]),
      ],
    },
    {
      title: words.footerColumns.legal,
      links: [local(pages.privacy), local(pages.imprint), link(words.license)],
    },
  ]
}
