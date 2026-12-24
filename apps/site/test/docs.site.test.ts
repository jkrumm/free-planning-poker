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

/** The files a page offers a narrow screen. */
const sourcesOf = (html: string) =>
  [...html.matchAll(/<source\b[^>]*\ssrcset="([^"]*)"/gi)].map((match) => match[1] ?? '')

/** The words of what the search indexes of a page: its article without the parts it marks as ignored. */
const indexedWords = (html: string) => {
  const article = /<article[^>]*data-pagefind-body[^>]*>([\s\S]*)<\/article>/.exec(html)?.[1] ?? ''
  const body = article
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<(div|nav) [^>]*data-pagefind-ignore[^>]*>[\s\S]*?<\/\1>/g, ' ')
  return new Set(
    textOf(body)
      .toLowerCase()
      .match(/[a-z]{7,}/g) ?? [],
  )
}

/** The words a page is found by without its text: its title, its h1 and its descriptions. */
const headWords = (html: string) =>
  textOf(
    [...html.matchAll(/<title>[^<]*<\/title>|<h1[^>]*>[\s\S]*?<\/h1>|content="[^"]*"/g)].join(' '),
  ).toLowerCase()

/** The five values of the search's `type` filter, and the built pages each one holds. */
const searchTypes = {
  docs: (file: string) => file.startsWith('docs/'),
  guide: (file: string) => file === 'guide.html' || file.startsWith('guides/'),
  blog: (file: string) => file.startsWith('blog/'),
  glossary: (file: string) => file.startsWith('glossary/'),
  vs: (file: string) => file.startsWith('vs/'),
}
const typeNames = Object.keys(searchTypes) as (keyof typeof searchTypes)[]

/** The pages of a build the search has to hold, each with its type. */
const searchedPages = async (root: string) => {
  const files = (await listFiles(root)).filter((file) => file.endsWith('.html'))
  return typeNames.flatMap((type) =>
    files.filter((file) => searchTypes[type](file)).map((file) => ({ type, file })),
  )
}

type Hit = { url: string; filters: { type?: string[] } }
type Pagefind = {
  options: (options: { basePath: string; noWorker: boolean }) => Promise<void>
  search: (
    term: string | null,
    options?: { filters: { type: string } },
  ) => Promise<{ results: { data: () => Promise<Hit> }[] }>
  destroy: () => Promise<void>
}

/** The search of a build. The runtime reads its index over HTTP, as in a browser: the folder on a port the system picks. */
const openSearch = async (root: string) => {
  const server = Bun.serve({
    port: 0,
    fetch: (request) => new Response(Bun.file(join(root, new URL(request.url).pathname))),
  })
  const pagefind = (await import(join(root, 'pagefind/pagefind.js'))) as Pagefind
  await pagefind.options({ basePath: new URL('/pagefind/', server.url).href, noWorker: true })
  return {
    /** What a term finds, or with no term every page of a type. */
    find: async (term: string | null, type?: string) => {
      const { results } = await pagefind.search(
        term,
        type === undefined ? undefined : { filters: { type } },
      )
      const hits = await Promise.all(results.map((result) => result.data()))
      // A hit carries the served address (`/docs/rounds`, basalt-ui 3.33); the build's file for it ends in .html.
      return hits.map((hit) => ({
        file: `${new URL(hit.url, server.url).pathname.slice(1).replace(/\.html$/, '') || 'index'}.html`,
        types: hit.filters.type,
      }))
    },
    close: async () => {
      await pagefind.destroy()
      await server.stop(true)
    },
  }
}
type Search = Awaited<ReturnType<typeof openSearch>>

describe.each(realOutputs)('documentation, build %s', (output) => {
  const root = outputRoot(output)

  test('every page of the collection is built, listed on /docs and linked to its neighbours', async () => {
    const index = await readText(root, 'docs.html')
    for (const slug of slugs) {
      expect(index).toContain(`href="/docs/${slug}"`)
      const html = await readText(root, `docs/${slug}.html`)
      expect(html).toContain('aria-label="More pages"')
      expect(html).toContain('data-slot="pager"')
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
      const html = await readText(root, `docs/${slug}.html`)
      for (const src of sourcesOf(html))
        expect(existsSync(join(root, src)), `${slug}: ${src}`).toBe(true)
      for (const image of imagesOf(html)) {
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
      // The dark and phone files of a picture are named after the file the Markdown shows (scripts/docs-pictures.ts).
      expect(used).toContain(`/docs/img/${name.replace(/(-phone)?(-dark)?\.webp$/, '.webp')}`)
  })

  test('a picture follows the scheme, and a wide one gives a phone its own screen', async () => {
    const html = await readText(root, 'docs/rounds.html')
    expect(html).toContain('src="/docs/img/round-voting-dark.webp"')
    expect(sourcesOf(html)).toContain('/docs/img/round-voting-phone.webp')
    expect(sourcesOf(html)).toContain('/docs/img/round-voting-phone-dark.webp')
  })

  test('only the search runtime and the index are shipped from Pagefind', async () => {
    const files = await listFiles(join(root, 'pagefind'))
    expect(files.filter((file) => /-ui\.|highlight/.test(file))).toEqual([])
  })
})

describe('the search over the built index', () => {
  const root = outputRoot('production')
  let search: Search

  beforeAll(async () => {
    search = await openSearch(root)
  })

  afterAll(async () => {
    await search.close()
  })

  test('holds every article page of the five types under its type, and no other page', async () => {
    const pages = await searchedPages(root)
    for (const type of typeNames) {
      const expected = pages.filter((page) => page.type === type).map((page) => page.file)
      expect(expected.length, type).toBeGreaterThan(0)
      const found = (await search.find(null, type)).map((hit) => hit.file)
      expect(found.toSorted(), type).toEqual(expected.toSorted())
    }
  })

  test('returns a page of each type for a word that only its body holds', async () => {
    const pages = await Promise.all(
      (await searchedPages(root)).map(async (page) => {
        const html = await readText(root, page.file)
        return { ...page, head: headWords(html), words: indexedWords(html) }
      }),
    )
    const checked: string[] = []
    for (const page of pages) {
      const only = [...page.words].find(
        (word) =>
          !page.head.includes(word) &&
          pages.every((other) => other === page || !other.words.has(word)),
      )
      if (only === undefined) continue
      checked.push(page.type)
      expect(await search.find(only), `${page.file}: ${only}`).toContainEqual({
        file: page.file,
        types: [page.type],
      })
    }
    expect(checked.length).toBeGreaterThan(pages.length / 2)
    expect([...new Set(checked)].toSorted()).toEqual([...typeNames].toSorted())
  })

  // Pagefind falls back to shorter beginnings of a word, so only a script no page is written in surely finds nothing.
  test('returns nothing for a word no page holds', async () => {
    expect(await search.find('жжжж')).toEqual([])
  })
})

describe('a draft in the search', () => {
  const drafts = ['guides/draft-guide.html', 'glossary/draft-term.html', 'blog/draft-post.html']
  let production: Search
  let beta: Search

  beforeAll(async () => {
    production = await openSearch(outputRoot('fixture-production'))
    beta = await openSearch(outputRoot('fixture-beta'))
  })

  afterAll(async () => {
    await production.close()
    await beta.close()
  })

  test('is listed and found by its words in the beta build only', async () => {
    const listed = async (search: Search) =>
      (await Promise.all(typeNames.map((type) => search.find(null, type))))
        .flat()
        .map((hit) => hit.file)
    const inBeta = await listed(beta)
    const inProduction = await listed(production)
    for (const draft of drafts) {
      expect(inBeta).toContain(draft)
      expect(inProduction).not.toContain(draft)
    }
    // "Words nobody has read yet." is what the draft guide and post say. Pagefind falls back to shorter beginnings of a
    // word, so production may answer with other pages, never with a draft.
    const found = (await beta.find('nobody')).map((hit) => hit.file)
    const published = (await production.find('nobody')).map((hit) => hit.file)
    for (const draft of ['guides/draft-guide.html', 'blog/draft-post.html']) {
      expect(found).toContain(draft)
      expect(published).not.toContain(draft)
    }
  })
})
