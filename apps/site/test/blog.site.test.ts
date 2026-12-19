import { describe, expect, test } from 'bun:test'
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { translatedLocales } from '../src/lib/content-index.ts'
import { allOutputs, listFiles, outputRoot, readText } from './output.ts'

const origin = 'https://free-planning-poker.com'
const slugShape = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const itemsIn = (xml: string) => (xml.match(/<item>/g) ?? []).length

/** The posts of src/content/blog that the beta build shows. */
const betaPosts = [
  'estimate-jira-tickets-with-planning-poker',
  'how-long-should-a-planning-poker-round-take',
  'how-to-estimate-a-story-you-do-not-understand',
  'is-agile-dead',
  'story-points-vs-hours',
  'team-never-agrees-on-an-estimate',
  'what-is-new-in-9-0-0',
  'why-still-estimate',
]

/** The post slugs the build wrote: blog/<slug>.html, the feed and the index excluded. */
function builtSlugs(files: string[]): string[] {
  return files
    .filter((file) => file.startsWith('blog/') && file.endsWith('.html'))
    .map((file) => file.slice('blog/'.length, -'.html'.length))
    .toSorted()
}

/** The post names in a content folder, from the file names the glob loader reads (no leading underscore). */
async function sourceSlugs(dir: string): Promise<string[]> {
  const names = await readdir(dir)
  return names
    .filter((name) => /\.mdx?$/.test(name) && !name.startsWith('_'))
    .map((name) => name.replace(/\.mdx?$/, ''))
    .toSorted()
}

describe('fixture content, production build', () => {
  const root = outputRoot('fixture-production')

  test('the index lists the published post and no draft', async () => {
    const index = await readText(root, 'blog.html')
    expect(index).toContain('href="/blog/published-post"')
    expect(index).not.toContain('draft-post')
  })

  test('the feed is RSS 2.0 with one item, the published post', async () => {
    const xml = await readText(root, 'blog/rss.xml')
    expect(xml.startsWith('<?xml')).toBe(true)
    expect(xml).toContain('<rss version="2.0"')
    expect(itemsIn(xml)).toBe(1)
    expect(xml).toContain(`<link>${origin}/blog/published-post</link>`)
    expect(xml).toContain('<title>Published post</title>')
    expect(xml).toContain('<pubDate>')
    expect(xml).not.toContain('draft-post')
  })

  test('the footer links /blog', async () => {
    expect(await readText(root, 'index.html')).toContain('href="/blog"')
  })

  test('the post has a page of its own, and no file names the draft', async () => {
    const files = await listFiles(root)
    expect(files).toContain('blog/published-post.html')
    for (const rel of files) expect(await readText(root, rel)).not.toContain('draft-post')
  })
})

describe('fixture content, beta build', () => {
  const root = outputRoot('fixture-beta')

  test('the feed holds the draft too, and the draft page is marked', async () => {
    expect(itemsIn(await readText(root, 'blog/rss.xml'))).toBe(2)
    const page = await readText(root, 'blog/draft-post.html')
    expect(page).toContain('Draft: this page is not published yet.')
    expect(page).toContain('<meta name="robots" content="noindex, nofollow"')
  })
})

describe('real content', () => {
  // Two posts are published; the release note waits for its release and the argued posts and the tracker how-to for the owner's read, all drafts.
  const publishedPosts = [
    'how-long-should-a-planning-poker-round-take',
    'team-never-agrees-on-an-estimate',
  ]
  const draftPosts = [
    'what-is-new-in-9-0-0',
    'is-agile-dead',
    'estimate-jira-tickets-with-planning-poker',
    'how-to-estimate-a-story-you-do-not-understand',
    'why-still-estimate',
    'story-points-vs-hours',
  ]

  test('production has the published posts, their index entries and feed items, and no draft', async () => {
    const root = outputRoot('production')
    const files = await listFiles(root)
    expect(files).toContain('blog.html')
    expect(files).toContain('blog/rss.xml')
    for (const slug of publishedPosts) expect(files).toContain(`blog/${slug}.html`)
    for (const slug of draftPosts) expect(files).not.toContain(`blog/${slug}.html`)
    const index = await readText(root, 'blog.html')
    for (const slug of publishedPosts) expect(index).toContain(`href="/blog/${slug}"`)
    for (const slug of draftPosts) expect(index).not.toContain(slug)
    expect(itemsIn(await readText(root, 'blog/rss.xml'))).toBe(publishedPosts.length)
    expect(await readText(root, 'index.html')).toContain('href="/blog"')
  })

  test('beta has the index, the feed and every post: the release note noindex, the others indexed', async () => {
    const root = outputRoot('beta')
    const files = await listFiles(root)
    expect(files).toContain('blog.html')
    expect(files).toContain('blog/rss.xml')
    const index = await readText(root, 'blog.html')
    for (const slug of betaPosts) {
      expect(files).toContain(`blog/${slug}.html`)
      expect(index).toContain(`href="/blog/${slug}"`)
      const page = await readText(root, `blog/${slug}.html`)
      const robots = draftPosts.includes(slug) ? 'noindex, nofollow' : 'index, follow'
      expect(page).toContain(`<meta name="robots" content="${robots}"`)
      expect(page).toContain('"@type":"Article"')
    }
    expect(itemsIn(await readText(root, 'blog/rss.xml'))).toBe(betaPosts.length)
  })
})

describe.each(allOutputs)('the feed autodiscovery link, build %s', (output) => {
  test('every page names the feed exactly when /blog is built', async () => {
    const root = outputRoot(output)
    const files = await listFiles(root)
    const hasFeed = files.includes('blog/rss.xml')
    for (const file of files.filter((name) => name.endsWith('.html'))) {
      const html = await readText(root, file)
      const feeds = [
        ...html.matchAll(/<link rel="alternate" type="application\/rss\+xml" href="([^"]*)"/g),
      ].map((match) => match[1])
      // A page in a language that has a post names that language's feed, else the English one.
      const locale = translatedLocales.find(
        (code) => file.startsWith(`${code}/`) || file === `${code}.html`,
      )
      const feed =
        locale && files.includes(`${locale}/blog/rss.xml`)
          ? `/${locale}/blog/rss.xml`
          : '/blog/rss.xml'
      expect(feeds, file).toEqual(hasFeed ? [`https://free-planning-poker.com${feed}`] : [])
    }
  })
})

describe.each([
  { output: 'beta' as const, dir: join(import.meta.dir, '..', 'src', 'content', 'blog') },
  { output: 'fixture-beta' as const, dir: join(import.meta.dir, 'fixtures', 'content', 'blog') },
])('post addresses, build $output', ({ output, dir }) => {
  test('each address is lower case with hyphens and is its file name', async () => {
    const sources = await sourceSlugs(dir)
    expect(sources.length).toBeGreaterThan(0)
    for (const slug of sources) expect(slug).toMatch(slugShape)
    expect(builtSlugs(await listFiles(outputRoot(output)))).toEqual(sources)
  })
})

/** A post from this day on is held to the article reference (.claude/skills/basalt-site/references/article.md). */
const articleReferenceDay = '2026-12-14'
const blogDir = join(import.meta.dir, '..', 'src', 'content', 'blog')

const wordsOf = (text: string) =>
  text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length

/** The prose of a built post: its lead, paragraphs and list items, with no table, caption, quote or frame part. */
const proseWords = (html: string) =>
  [...html.matchAll(/<(p|li)(?: data-lead="")?>([\s\S]*?)<\/\1>/g)]
    .map((match) => match[2]?.replace(/<[^>]*>/g, ' ') ?? '')
    .reduce((sum, text) => sum + wordsOf(text), 0)

/** The post's own body: from its prose container to the questions (else the frame's related list). */
function bodyOf(html: string): string {
  const start = html.indexOf('data-slot="prose"')
  const end = [html.indexOf('<h2>Questions'), html.indexOf('data-slot="article-related"')].find(
    (index) => index > start,
  )
  return html.slice(start, end ?? html.length)
}

/** The posts at or after the reference day, read from their source: slug, title and the number of questions. */
async function referencePosts(): Promise<{ slug: string; title: string; questions: number }[]> {
  const posts = []
  for (const name of (await readdir(blogDir)).toSorted()) {
    if (!/^[^_].*\.mdx?$/.test(name)) continue
    const front = (await readFile(join(blogDir, name), 'utf8')).split('---')[1] ?? ''
    if ((/^published: (\S+)/m.exec(front)?.[1] ?? '') < articleReferenceDay) continue
    const title = /^title: (.*)$/m.exec(front)?.[1]?.replace(/^"|"$/g, '') ?? ''
    posts.push({
      slug: name.replace(/\.mdx?$/, ''),
      title,
      questions: (front.match(/^ {2}- question:/gm) ?? []).length,
    })
  }
  return posts
}

describe('posts written to the article reference', () => {
  const root = outputRoot('beta')

  test('there is at least one', async () => {
    expect((await referencePosts()).length).toBeGreaterThan(0)
  })

  test('each has a title of at most 10 words and three or four questions', async () => {
    for (const post of await referencePosts()) {
      expect(wordsOf(post.title), post.slug).toBeLessThanOrEqual(10)
      expect(post.questions, post.slug).toBeGreaterThanOrEqual(3)
      expect(post.questions, post.slug).toBeLessThanOrEqual(4)
    }
  })

  test('each h2 is at most 6 words and holds a visual, and no section runs past 150 words', async () => {
    for (const post of await referencePosts()) {
      const html = await readText(root, `blog/${post.slug}.html`)
      const sections = bodyOf(html).split(/<h2[\s>]/)
      expect(sections.length, post.slug).toBeGreaterThan(4)
      for (const section of sections.slice(1)) {
        const heading = /^[^>]*>([\s\S]*?)<\/h2>/.exec(section)?.[1]?.replace(/<[^>]*>/g, '') ?? ''
        // A visual is a table, svg, img, figure or a basalt-ui part (data-slot); the frame's own action is none.
        const visual = /<table|<svg|<img|<figure|data-slot="(?!article-action)/.test(section)
        expect(wordsOf(heading), `${post.slug}: ${heading}`).toBeLessThanOrEqual(6)
        expect(visual, `${post.slug}: no visual under "${heading}"`).toBe(true)
        expect(proseWords(section), `${post.slug}: ${heading}`).toBeLessThanOrEqual(150)
      }
    }
  })

  test('each has 600 to 900 words of prose', async () => {
    for (const post of await referencePosts()) {
      const words = proseWords(bodyOf(await readText(root, `blog/${post.slug}.html`)))
      expect(words, post.slug).toBeGreaterThanOrEqual(600)
      expect(words, post.slug).toBeLessThanOrEqual(900)
    }
  })
})
