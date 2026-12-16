import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { listFiles, outputRoot, readText, realOutputs, textOf } from './output.ts'

const content = join(import.meta.dir, '../src/content/docs')
const slugs = readdirSync(content)
  .filter((name) => name.endsWith('.md'))
  .map((name) => name.slice(0, -'.md'.length))

const imagesOf = (html: string) =>
  [...(/<main[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1] ?? '').matchAll(/<img\b[^>]*>/g)].map(
    ([tag]) => ({
      src: /\ssrc="([^"]*)"/.exec(tag)?.[1] ?? '',
      alt: /\salt="([^"]*)"/.exec(tag)?.[1] ?? '',
    }),
  )

/** The words of what the search indexes of a page: its article without the parts it marks as ignored. */
const indexedWords = (html: string) => {
  const article = /<article[^>]*data-pagefind-body[^>]*>([\s\S]*)<\/article>/.exec(html)?.[1] ?? ''
  const body = article.replace(/<(div|nav) [^>]*data-pagefind-ignore[^>]*>[\s\S]*?<\/\1>/g, ' ')
  return new Set(
    textOf(body)
      .toLowerCase()
      .match(/[a-z]{7,}/g) ?? [],
  )
}

describe.each(realOutputs)('documentation, build %s', (output) => {
  const root = outputRoot(output)

  test('every page of the collection is built, listed on /docs and linked to its neighbours', async () => {
    const index = await readText(root, 'docs.html')
    for (const slug of slugs) {
      expect(index).toContain(`href="/docs/${slug}"`)
      const html = await readText(root, `docs/${slug}.html`)
      expect(html).toContain('aria-label="More pages"')
      expect(html).toContain('action="/docs/search"')
    }
  })

  test('the index is grouped', async () => {
    const index = await readText(root, 'docs.html')
    const main = /<main[^>]*>([\s\S]*)<\/main>/.exec(index)?.[1] ?? ''
    const orderOf = (slug: string) =>
      Number(/^order: (\d+)$/m.exec(readFileSync(join(content, `${slug}.md`), 'utf8'))?.[1])
    const [first] = slugs.toSorted((a, b) => orderOf(a) - orderOf(b))
    expect(index.match(/<h1[\s>]/g)).toHaveLength(1)
    const groups = [...main.matchAll(/<section\b[^>]*>([\s\S]*?)<\/section>/g)].map(
      (match) => match[1] ?? '',
    )
    expect(groups).toHaveLength(4)
    for (const group of groups) expect(group.match(/<h2 id="group-/g)).toHaveLength(1)
    for (const slug of slugs) expect(main.split(`href="/docs/${slug}"`).length - 1, slug).toBe(1)
    const card = main.slice(0, main.indexOf('<section'))
    expect(card).toContain(`href="/docs/${first}"`)
    expect(index).not.toContain('noindex')
    expect(existsSync(join(root, 'lab/docs.html'))).toBe(false)
  })

  test('the index brings its own frame, so its container queries have a container', async () => {
    const index = await readText(root, 'docs.html')
    expect(index).toMatch(/<main class="@container[ "]/)
  })

  test("the section navigation beside a page stays out of the search, so a page is not found by another page's title", async () => {
    for (const slug of slugs) {
      const html = await readText(root, `docs/${slug}.html`)
      const navs = html.match(/<div data-slot="site-nav"/g) ?? []
      expect(navs.length, slug).toBeGreaterThan(0)
      expect(html.match(/<div data-pagefind-ignore><div data-slot="site-nav"/g)?.length, slug).toBe(
        navs.length,
      )
    }
  })

  test('every image exists and has alt text', async () => {
    let seen = 0
    for (const slug of slugs) {
      for (const image of imagesOf(await readText(root, `docs/${slug}.html`))) {
        seen += 1
        expect(image.alt.length, `${slug}: ${image.src}`).toBeGreaterThan(20)
        expect(existsSync(join(root, image.src)), `${slug}: ${image.src}`).toBe(true)
      }
    }
    expect(seen).toBeGreaterThanOrEqual(slugs.length - 1)
  })

  test('no committed screenshot is left unused', () => {
    const used = slugs.map((slug) => readFileSync(join(content, `${slug}.md`), 'utf8')).join('')
    for (const name of readdirSync(join(import.meta.dir, '../public/docs/img')))
      expect(used).toContain(`/docs/img/${name}`)
  })

  test('the search page is kept out of every index and of the sitemap', async () => {
    expect(await readText(root, 'docs/search.html')).toContain('content="noindex, nofollow"')
    expect(await readText(root, 'sitemap-0.xml')).not.toContain('/docs/search')
  })

  test('only the search runtime and the index are shipped from Pagefind', async () => {
    const files = await listFiles(join(root, 'pagefind'))
    expect(files.filter((file) => /-ui\.|highlight/.test(file))).toEqual([])
  })
})

describe('the search over the built index', () => {
  const root = outputRoot('production')
  type Pagefind = {
    options: (options: { basePath: string; noWorker: boolean }) => Promise<void>
    search: (term: string) => Promise<{ results: { data: () => Promise<{ url: string }> }[] }>
    destroy: () => Promise<void>
  }
  // The runtime reads its index over HTTP, as it does in a browser: the built folder on a port the system picks.
  const server = Bun.serve({
    port: 0,
    fetch: (request) => new Response(Bun.file(join(root, new URL(request.url).pathname))),
  })
  let pagefind: Pagefind

  beforeAll(async () => {
    pagefind = (await import(join(root, 'pagefind/pagefind.js'))) as Pagefind
    await pagefind.options({ basePath: new URL('/pagefind/', server.url).href, noWorker: true })
  })

  afterAll(async () => {
    await pagefind.destroy()
    await server.stop(true)
  })

  test('returns a page for a word that appears only in its body', async () => {
    const pages = await Promise.all(
      slugs.map(async (slug) => {
        const html = await readText(root, `docs/${slug}.html`)
        const head = textOf(
          [...html.matchAll(/<title>[^<]*<\/title>|<h1[^>]*>[\s\S]*?<\/h1>|content="[^"]*"/g)].join(
            ' ',
          ),
        ).toLowerCase()
        return { slug, head, words: indexedWords(html) }
      }),
    )
    let checked = 0
    for (const page of pages) {
      const only = [...page.words].find(
        (word) =>
          !page.head.includes(word) &&
          pages.every((other) => other === page || !other.words.has(word)),
      )
      if (only === undefined) continue
      checked += 1
      const { results } = await pagefind.search(only)
      const urls = await Promise.all(
        results.map(async (result) => new URL((await result.data()).url, server.url).pathname),
      )
      expect(urls, `${page.slug}: ${only}`).toContain(`/docs/${page.slug}.html`)
    }
    expect(checked).toBeGreaterThan(slugs.length / 2)
  })

  // Pagefind falls back to shorter beginnings of a word, so only a script no page is written in surely finds nothing.
  test('returns nothing for a word no page holds', async () => {
    expect((await pagefind.search('жжжж')).results).toEqual([])
  })
})
