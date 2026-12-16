import { describe, expect, test } from 'bun:test'
import { allOutputs, idsOf, listFiles, outputRoot, prefixOf, readText } from './output.ts'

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

/** An entry's page, a translation under its language's folder. */
const entryPage = /^(?:(?:de|es|fr|zh|pt-br)\/)?(?:guides|glossary|vs|blog|docs)\/[^/]+\.html$/
const guidePage = /^(?:(?:de|es|fr|zh|pt-br)\/)?guide\.html$/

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
    const noGuide = entries.filter((rel) => {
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
