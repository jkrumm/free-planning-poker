/**
 * The languages of the landing page, in the order the page lists them. `draft` is the publish switch, as in a collection
 * entry's frontmatter: a draft page is built on the beta host only, and no hreflang, sitemap entry or language link
 * names it. A translation goes live when someone who speaks the language has read it (docs/v9/UX.md, Languages): set
 * its flag to false. `locale` is the address prefix (and the name Astro's i18n config knows), `catalogue` the room's
 * catalogue file, `tag` the BCP 47 tag of lang and hreflang.
 */
export const LANDING_LANGUAGES = [
  {
    locale: 'en',
    catalogue: 'en',
    tag: 'en',
    ogLocale: 'en_US',
    path: '/',
    name: 'English',
    data: { draft: false },
  },
  {
    locale: 'de',
    catalogue: 'de',
    tag: 'de',
    ogLocale: 'de_DE',
    path: '/de',
    name: 'Deutsch',
    data: { draft: true },
  },
  {
    locale: 'es',
    catalogue: 'es',
    tag: 'es',
    ogLocale: 'es_ES',
    path: '/es',
    name: 'Español',
    data: { draft: true },
  },
  {
    locale: 'fr',
    catalogue: 'fr',
    tag: 'fr',
    ogLocale: 'fr_FR',
    path: '/fr',
    name: 'Français',
    data: { draft: true },
  },
  {
    locale: 'zh',
    catalogue: 'zh',
    tag: 'zh-Hans',
    ogLocale: 'zh_CN',
    path: '/zh',
    name: '简体中文',
    data: { draft: true },
  },
  {
    locale: 'pt-br',
    catalogue: 'pt-BR',
    tag: 'pt-BR',
    ogLocale: 'pt_BR',
    path: '/pt-br',
    name: 'Português (Brasil)',
    data: { draft: true },
  },
] as const

export type LandingLocale = (typeof LANDING_LANGUAGES)[number]['locale']
