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
const prefix = 'Free Planning Poker - '

const pages = [
  {
    path: '/',
    file: 'index.html',
    // Not v1's words: the home title says what a searcher looks for.
    title: 'Free Planning Poker Online | No Sign-Up',
    ids: ['features', 'privacy'],
  },
  {
    path: '/guide',
    file: 'guide.html',
    title: prefix + 'Planning poker: the complete guide',
    ids: ['master-the-art-of-planning-poker'],
  },
  { path: '/analytics', file: 'analytics.html', title: prefix + 'Analytics', ids: [] },
  { path: '/roadmap', file: 'roadmap.html', title: prefix + 'Roadmap', ids: [] },
  { path: '/contact', file: 'contact.html', title: prefix + 'Contact', ids: [] },
  {
    path: '/self-hosting',
    file: 'self-hosting.html',
    title: prefix + 'Self-hosting',
    ids: ['start', 'update', 'backup', 'not-included'],
  },
  {
    path: '/privacy',
    file: 'privacy.html',
    title: prefix + 'Privacy',
    ids: ['contact-form', 'deletion'],
  },
  {
    path: '/imprint',
    file: 'imprint.html',
    title: prefix + 'Imprint',
    ids: ['license'],
  },
  { path: '/404', file: '404.html', title: prefix + '404 - Page Not Found', ids: [] },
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
