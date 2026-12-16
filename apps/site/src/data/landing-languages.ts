/**
 * The languages of the site, in the order the landing page lists them. Each has two publish switches, read as a collection
 * entry's `draft` is: `data.draft` switches the landing page, `content.draft` every other page of that language (guides,
 * glossary, comparisons, the guide, blog, docs, about, contact, self-hosting, imprint, privacy). A draft page is built on the
 * beta host only, and no hreflang, sitemap entry or language link names it. Both flags per language are the whole publish
 * decision, and `content.draft: false` goes only with `data.draft: false`. A translation goes live when someone who speaks
 * the language has read it (docs/v9/UX.md, Languages): set its flag to false. `locale` is the address prefix (and the name
 * Astro's i18n config knows), `catalogue` the room's catalogue file, `tag` the BCP 47 tag of lang and hreflang.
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
    content: { draft: false },
  },
  {
    locale: 'de',
    catalogue: 'de',
    tag: 'de',
    ogLocale: 'de_DE',
    path: '/de',
    name: 'Deutsch',
    data: { draft: true },
    content: { draft: true },
  },
  {
    locale: 'es',
    catalogue: 'es',
    tag: 'es',
    ogLocale: 'es_ES',
    path: '/es',
    name: 'Español',
    data: { draft: true },
    content: { draft: true },
  },
  {
    locale: 'fr',
    catalogue: 'fr',
    tag: 'fr',
    ogLocale: 'fr_FR',
    path: '/fr',
    name: 'Français',
    data: { draft: true },
    content: { draft: true },
  },
  {
    locale: 'zh',
    catalogue: 'zh',
    tag: 'zh-Hans',
    ogLocale: 'zh_CN',
    path: '/zh',
    name: '简体中文',
    data: { draft: true },
    content: { draft: true },
  },
  {
    locale: 'pt-br',
    catalogue: 'pt-BR',
    tag: 'pt-BR',
    ogLocale: 'pt_BR',
    path: '/pt-br',
    name: 'Português (Brasil)',
    data: { draft: true },
    content: { draft: true },
  },
] as const

export type LandingLocale = (typeof LANDING_LANGUAGES)[number]['locale']
