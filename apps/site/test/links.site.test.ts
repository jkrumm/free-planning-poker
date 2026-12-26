import { describe, expect, test } from 'bun:test'
import {
  allOutputs,
  entryPage,
  guidePage,
  idsOf,
  listFiles,
  outputRoot,
  prefixOf,
  readText,
  withoutLanguageLinks,
} from './output.ts'
import { translatedLocales } from '../src/lib/content-index.ts'

// The room app and the API are other apps behind the same origin; their links are not the site's to resolve.
const notTheSite = /^\/(?:room|_room|api)(?:\/|$)/

/** The file a site path is served from, as Workers static assets would find it. */
function fileOf(path: string, files: Set<string>): string | undefined {
  const candidates =
    path === '/'
      ? ['index.html']
      : [path.slice(1), `${path.slice(1)}.html`, `${path.slice(1)}/index.html`]
  return candidates.find((candidate) => files.has(candidate))
}

// Production holds what is published; the beta builds hold the drafts too, so no draft arrives as an orphan.
describe.each(allOutputs)('pillar and cluster links, build %s', (output) => {
  test('every entry links the guide and is linked from another article of its own language', async () => {
    const root = outputRoot(output)
    const pages = (await listFiles(root)).filter(
      (rel) => guidePage.test(rel) || entryPage.test(rel),
    )
    const links = new Map<string, Set<string>>()
    for (const rel of pages) {
      const article = /<article[^>]*>[\s\S]*<\/article>/.exec(await readText(root, rel))?.[0] ?? ''
      links.set(
        rel,
        new Set([...article.matchAll(/\shref="(\/[^"#]*)/g)].map((match) => match[1] ?? '')),
      )
    }
    const entries = pages.filter((rel) => entryPage.test(rel))
    expect(entries.length).toBeGreaterThan(0)
    // Each language is its own cluster: its guide when the build has one, and links from its own pages only.
    // A documentation page ends in its pager alone (articles.site.test.ts): its reader is in the room already.
    const noGuide = entries.filter((rel) => {
      if (/(?:^|\/)docs\//.test(rel)) return false
      const prefix = prefixOf(rel)
      const guide = prefix === undefined ? 'guide.html' : `${prefix}/guide.html`
      return links.has(guide) && !links.get(rel)?.has(`/${guide.slice(0, -'.html'.length)}`)
    })
    const orphans: string[] = []
    for (const rel of entries) {
      const prefix = prefixOf(rel)
      const path = `/${rel.slice(0, -'.html'.length)}`
      const fromArticle = [...links].some(
        ([from, hrefs]) => from !== rel && prefixOf(from) === prefix && hrefs.has(path),
      )
      if (fromArticle) continue
      // A translation with no guide yet has no pillar to link its entries; its section's index does.
      const index = `${rel.slice(0, rel.lastIndexOf('/'))}.html`
      if (
        prefix === undefined ||
        links.has(`${prefix}/guide.html`) ||
        !(await readText(root, index)).includes(`href="${path}"`)
      )
        orphans.push(rel)
    }
    expect({ noGuide, orphans }).toEqual({ noGuide: [], orphans: [] })
  })
})

// An index page (/glossary, /de/vs) is found by the pages that are not its own: a reader of the rest of the site reaches it.
const indexPage = new RegExp(
  `^(?:(?:${translatedLocales.join('|')})/)?(?:blog|docs|glossary|guides|vs)\\.html$`,
)

describe.each(allOutputs)('index pages, build %s', (output) => {
  test('every index page is linked from a page that is not one of its own entries', async () => {
    const root = outputRoot(output)
    const files = (await listFiles(root)).filter((rel) => rel.endsWith('.html'))
    const indexes = files.filter((rel) => indexPage.test(rel))
    expect(indexes.length).toBeGreaterThan(0)
    const linked = new Set<string>()
    for (const rel of files)
      for (const [, href] of (await readText(root, rel)).matchAll(/<a\s[^>]*?href="(\/[^"#?]*)/g))
        if (rel !== `${href?.slice(1)}.html` && !rel.startsWith(`${href?.slice(1)}/`))
          linked.add(href ?? '')
    expect(indexes.filter((rel) => !linked.has(`/${rel.slice(0, -'.html'.length)}`))).toEqual([])
  })
})

describe.each(allOutputs)('links of a translated page, build %s', (output) => {
  // The language switches are the links to another language: hreflang, or a row of the header's menu.
  test('link no English page that the build holds in their language', async () => {
    const root = outputRoot(output)
    const files = new Set(await listFiles(root))
    const english: string[] = []
    for (const rel of files) {
      const prefix = prefixOf(rel)
      if (prefix === undefined || !rel.endsWith('.html')) continue
      for (const [tag] of withoutLanguageLinks(await readText(root, rel)).matchAll(/<a\s[^>]*>/g)) {
        const path = /\shref="(\/[^"#?]*)/.exec(tag)?.[1]
        if (
          path === undefined ||
          tag.includes(' hreflang=') ||
          prefixOf(path.slice(1)) !== undefined
        )
          continue
        const own = path === '/' ? `${prefix}.html` : `${prefix}${path}.html`
        if (files.has(own)) english.push(`${rel} -> ${path}`)
      }
    }
    expect(english).toEqual([])
  })
})

describe.each(allOutputs)('internal links, build %s', (output) => {
  test('every link and anchor resolves to a built page', async () => {
    const root = outputRoot(output)
    const files = new Set(await listFiles(root))
    const broken: string[] = []
    for (const rel of files) {
      if (!rel.endsWith('.html')) continue
      const html = await readText(root, rel)
      for (const link of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
        const url = link[1] ?? ''
        if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) continue
        const [path = '', hash] = url.split('#')
        if (notTheSite.test(path)) continue
        const target = path === '' ? rel : fileOf(path, files)
        if (target === undefined) {
          broken.push(`${rel} -> ${url}`)
        } else if (
          hash &&
          target.endsWith('.html') &&
          !idsOf(await readText(root, target)).has(hash)
        ) {
          broken.push(`${rel} -> ${url} (no such anchor)`)
        }
      }
    }
    expect(broken).toEqual([])
  })
})
