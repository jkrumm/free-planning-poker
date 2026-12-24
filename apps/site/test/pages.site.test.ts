import { describe, expect, test } from 'bun:test'
import {
  canonicalOf,
  idsOf,
  listFiles,
  metaOf,
  outputRoot,
  readText,
  realOutputs,
  titleOf,
} from './output.ts'

const origin = 'https://free-planning-poker.com'
const suffix = ' | Free Planning Poker'

const pages = [
  {
    path: '/',
    file: 'index.html',
    // Not v1's words: the home title says what a searcher looks for.
    title: 'Free Planning Poker Online | Scrum Poker, No Sign-Up',
    ids: ['features', 'privacy'],
  },
  {
    path: '/guide',
    file: 'guide.html',
    title: 'Planning poker rules and how to play' + suffix,
    ids: ['master-the-art-of-planning-poker'],
  },
  { path: '/analytics', file: 'analytics.html', title: 'Analytics' + suffix, ids: [] },
  { path: '/roadmap', file: 'roadmap.html', title: 'Roadmap' + suffix, ids: [] },
  { path: '/contact', file: 'contact.html', title: 'Contact' + suffix, ids: [] },
  {
    path: '/self-hosting',
    file: 'self-hosting.html',
    title: 'Self-hosting' + suffix,
    ids: ['start', 'update', 'backup', 'not-included'],
  },
  {
    path: '/privacy',
    file: 'privacy.html',
    title: 'Privacy' + suffix,
    ids: ['contact-form', 'deletion'],
  },
  {
    path: '/imprint',
    file: 'imprint.html',
    title: 'Imprint' + suffix,
    ids: ['license'],
  },
  { path: '/404', file: '404.html', title: '404 - Page Not Found' + suffix, ids: [] },
]

describe.each(realOutputs)('every v1 page, build %s', (output) => {
  test.each(pages)('$path has title, description, canonical and anchors', async (page) => {
    const html = await readText(outputRoot(output), page.file)
    expect(titleOf(html)).toBe(page.title)
    expect(metaOf(html, 'description')?.length).toBeGreaterThan(20)
    expect(canonicalOf(html)).toBe(origin + page.path)
    expect(html).toContain('<html lang="en"')
    expect(metaOf(html, 'robots')).toBe(
      page.path === '/404' ? 'noindex, nofollow' : 'index, follow',
    )
    for (const id of page.ids) expect(idsOf(html).has(id)).toBe(true)
  })

  test('each page is a file of its own name, so Workers static assets serve it without a redirect', async () => {
    const files = await listFiles(outputRoot(output))
    for (const page of pages) expect(files).toContain(page.file)
    expect(files.filter((file) => file.endsWith('/index.html'))).toEqual([])
  })

  test('the page text is in the HTML', async () => {
    const root = outputRoot(output)
    expect(await readText(root, 'guide.html')).toContain(
      '<td>You still have to find out how to build a part of it</td>',
    )
    expect(await readText(root, 'privacy.html')).toContain(
      'Bayerisches Landesamt für Datenschutzaufsicht',
    )
  })
})
