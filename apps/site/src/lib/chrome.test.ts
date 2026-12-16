import { expect, test } from 'bun:test'
import { article } from '../strings.frame.de.ts'
import { chromeDe } from '../strings.landing.de.ts'
import { footerGroups, headerLinks } from './chrome.ts'
import type { PageIndex } from './translations.ts'

const none = { blog: false, docs: false, vs: false }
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

test('the blog, the docs and the comparisons are linked only while the build shows one', () => {
  const hidden = hrefs(footerGroups(none, ''))
  for (const href of ['/blog', '/docs', '/vs']) expect(hidden).not.toContain(href)
  const shown = hrefs(footerGroups({ blog: true, docs: true, vs: true }, ''))
  for (const href of ['/blog', '/docs', '/vs']) expect(shown).toContain(href)
  expect(items(none)).toEqual(['/guide', '/analytics', '/roadmap'])
  expect(items({ blog: true, docs: true, vs: false })).toEqual([
    '/guide',
    '/docs',
    '/analytics',
    '/roadmap',
    '/blog',
  ])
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
