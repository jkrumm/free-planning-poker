import { expect, test } from 'bun:test'
import { strings } from '../strings.en.ts'
import { article } from '../strings.frame.de.ts'
import { chromeDe } from '../strings.landing.de.ts'
import { chromeEs } from '../strings.landing.es.ts'
import { chromeFr } from '../strings.landing.fr.ts'
import { chromePtBr } from '../strings.landing.pt-br.ts'
import { chromeZh } from '../strings.landing.zh.ts'
import { builtWithParts, footerGroups, headerLinks, languageMenu } from './chrome.ts'
import { landingLanguages, withDrafts, type PageIndex } from './translations.ts'

const none = { blog: false, docs: false, glossary: false, vs: false }
const items = (visible: typeof none) =>
  headerLinks(visible, '/').map((item) => ('href' in item ? item.href : ''))
const current = (path: string) =>
  headerLinks(none, path)
    .filter((item) => 'current' in item && item.current)
    .map((item) => ('href' in item ? item.href : ''))
const hrefs = (groups: ReturnType<typeof footerGroups>) =>
  groups.flatMap((group) => group.links.map((entry) => entry.href))

test('the footer shows the donation link when the constant is set', () => {
  expect(hrefs(footerGroups(none, 'https://example.com/tip'))).toContain('https://example.com/tip')
})

test('the footer shows no donation link when the constant is empty', () => {
  const all = hrefs(footerGroups(none, ''))
  expect(all.some((href) => href.includes('paypal') || href.includes('tip'))).toBe(false)
  expect(
    footerGroups(none, '').flatMap((group) => group.links.map((entry) => entry.label)),
  ).not.toContain('Donate')
})

test('the footer always links the legal pages, the repository and the licence', () => {
  expect(hrefs(footerGroups(none, ''))).toEqual(
    expect.arrayContaining([
      '/privacy',
      '/imprint',
      '/contact',
      'https://github.com/jkrumm/free-planning-poker',
      '/imprint#license',
    ]),
  )
})

test('the blog, the docs, the glossary and the comparisons are linked only while the build shows one', () => {
  const hidden = hrefs(footerGroups(none, ''))
  for (const href of ['/blog', '/docs', '/glossary', '/vs']) expect(hidden).not.toContain(href)
  const shown = hrefs(footerGroups({ blog: true, docs: true, glossary: true, vs: true }, ''))
  for (const href of ['/blog', '/docs', '/glossary', '/vs']) expect(shown).toContain(href)
  expect(items(none)).toEqual(['/guide', '/analytics', '/roadmap'])
  expect(items({ blog: true, docs: true, glossary: true, vs: false })).toEqual([
    '/guide',
    '/docs',
    '/analytics',
    '/roadmap',
    '/blog',
  ])
})

test('how it is built is in the footer beside About, and not in the header', () => {
  const project = footerGroups(none, '').find(
    (group) => group.title === strings.footerColumns.project,
  )
  expect(project?.links.map((link) => link.href).slice(0, 2)).toEqual([
    '/about',
    '/how-it-is-built',
  ])
  expect(items({ blog: true, docs: true, glossary: true, vs: true })).not.toContain(
    '/how-it-is-built',
  )
})

test('the header marks the page the reader is on, and a page below it', () => {
  expect(current('/guide')).toEqual(['/guide'])
  expect(current('/roadmap')).toEqual(['/roadmap'])
  expect(current('/')).toEqual([])
})

test('a German page links the German page where it exists, else the English one', () => {
  const words = { ...chromeDe, ...article }
  const published = { draft: false }
  const index: PageIndex = new Map([
    [
      '/about',
      new Map([
        ['en' as const, published],
        ['de' as const, published],
      ]),
    ],
    ['/privacy', new Map([['en' as const, published]])],
  ])
  const footer = hrefs(footerGroups(none, '', words, 'de', 'beta', index))
  expect(footer).toContain('/de/about')
  expect(footer).toContain('/privacy')
  expect(footer).not.toContain('/de/privacy')
  expect(words.start.href).toBe('/room/new')
})

test('a German page marks its item current, on the German link and on the English one', () => {
  const words = { ...chromeDe, ...article }
  const index: PageIndex = new Map([['/guide', new Map([['de' as const, { draft: false }]])]])
  const marked = (path: string) =>
    headerLinks({ ...none, docs: true }, path, words, 'de', 'beta', index).flatMap((item) =>
      'href' in item && item.current ? [item.href] : [],
    )
  expect(marked('/de/guide')).toEqual(['/de/guide'])
  expect(marked('/de/docs/rooms')).toEqual(['/docs'])
})

test('the stack line links both names where its template puts them', () => {
  expect(builtWithParts('Built with {basalt} and {rollhook}', strings.stack)).toEqual([
    { text: 'Built with ' },
    { text: 'Basalt UI', href: 'https://basalt-ui.com' },
    { text: ' and ' },
    { text: 'RollHook', href: 'https://rollhook.com' },
  ])
})

test('every language carries both names exactly once in its stack line', () => {
  for (const words of [strings, chromeDe, chromeEs, chromeFr, chromePtBr, chromeZh]) {
    expect(words.builtWith.match(/\{basalt\}/g)).toHaveLength(1)
    expect(words.builtWith.match(/\{rollhook\}/g)).toHaveLength(1)
  }
})

const versions: PageIndex = new Map([
  [
    '/guide',
    new Map([
      ['en', { draft: false }],
      ['de', { draft: false }],
    ]),
  ],
  ['/roadmap', new Map([['en', { draft: false }]])],
])

test('the header lists the versions of a page by their own names, the current one marked', () => {
  const published = withDrafts('es,fr,zh,pt-br')
  expect(languageMenu('/de/guide', 'de', 'production', 'Sprachen', versions, published)).toEqual({
    label: 'DE',
    menu: [
      {
        title: 'Sprachen',
        entries: [
          { href: '/guide', label: 'English', lang: 'en', hrefLang: 'en' },
          { href: '/de/guide', label: 'Deutsch', lang: 'de', hrefLang: 'de', current: true },
        ],
      },
    ],
  })
})

test('a row names its language by the BCP 47 tag, not by the path prefix', () => {
  const index: PageIndex = new Map([
    [
      '/guide',
      new Map((['en', 'zh', 'pt-br'] as const).map((locale) => [locale, { draft: false }])),
    ],
  ])
  const menu = languageMenu('/guide', 'en', 'beta', 'Languages', index, landingLanguages)
  const rows = menu?.menu[0]?.entries.map((entry) => ('hrefLang' in entry ? entry.hrefLang : ''))
  expect(rows).toEqual(['en', 'zh-Hans', 'pt-BR'])
})

test('the header offers no language on a page this build has in one only', () => {
  expect(
    languageMenu('/roadmap', 'en', 'beta', 'Languages', versions, withDrafts('es,fr,zh,pt-br')),
  ).toBeUndefined()
  expect(
    languageMenu(
      '/guide',
      'en',
      'production',
      'Languages',
      versions,
      withDrafts('de,es,fr,zh,pt-br'),
    ),
  ).toBeUndefined()
})
