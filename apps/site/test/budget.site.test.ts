import { describe, expect, test } from 'bun:test'
import { gzipSync } from 'bun'
import { randomBytes } from 'node:crypto'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { allOutputs, listFiles, outputRoot, readText, withoutLanguageLinks } from './output.ts'
import { outsideIslands } from '../scripts/page-scripts.ts'

// A page's HTML is at most 22 kB gzip, without what its islands render (a slot's content counts) and without the head's
// hreflang links and the language list, which every added language enlarges (withoutLanguageLinks); its JavaScript has a
// budget of its own, 12 kB (make size-site). One number for every page and language: the earlier 13 kB, with exceptions
// page by page, was met by cutting sentences from translations. 22 kB holds the longest page, the Chinese
// guide (21.3 kB with the search's words in the button of the bar and of the menu, 2026-12-25), and is under a tenth of a
// second on a slow phone connection; speed is measured in make lab-site.
const pageBudgetBytes = 22 * 1024

test('the language links of a page are left out of its size, nothing else', () => {
  const html = [
    '<head><link rel="alternate" hreflang="de" href="https://example.com/de/a"><meta property="og:locale:alternate" content="de_DE"><meta property="og:locale" content="en_US"><link rel="alternate" type="application/rss+xml" href="/rss.xml"></head>',
    '<nav aria-label="Languages" data-languages data-pagefind-ignore><ul><li><a hreflang="de" href="/de/a">Deutsch</a></li></ul></nav>',
    '<ul><li><button popoverTarget="basalt-site-menu-p5">English</button><div><div><div><ul><li><a href="/de/a">Deutsch</a></li></ul></div></div></div></li></ul>',
    '<ul><li><details open="" class="group/menu"><summary>English</summary></details></li></ul>',
    '<nav aria-label="Main"><a href="/a">A</a></nav><a hreflang="de" href="/de/a">in text</a>',
  ].join('')
  expect(withoutLanguageLinks(html)).toBe(
    '<head><meta property="og:locale" content="en_US"><link rel="alternate" type="application/rss+xml" href="/rss.xml"></head><ul></ul><ul></ul><nav aria-label="Main"><a href="/a">A</a></nav><a hreflang="de" href="/de/a">in text</a>',
  )
})

// The islands of /analytics are its content: figures and charts drawn at build time, and the words each island takes in
// the page's language. The budget above leaves them out, so the page has one of its own over everything it sends: 25 kB
// in the longest language (2026-12-22), and room for a second deck. History, visits and returning users are read in the
// browser; a series written into the page breaks this first.
const statisticsBudgetBytes = 30 * 1024

// What a reader waits for before the first paint: the HTML as served, every stylesheet that blocks and every preloaded
// font, together. The test above leaves islands and languages out to judge the words of a page; this one counts the bytes
// on the line. A preloaded face competes with the stylesheet for the line (four of them were 277 kB, about a second on a
// phone), so it counts here; a face the stylesheet only names loads after the paint and does not (docs/v9/evidence/budgets.md).
const firstPaintBudgetBytes = 90 * 1024

/** The files a page's head makes the first paint wait for or compete with: blocking stylesheets and preloaded fonts. */
export function firstPaintFiles(html: string): string[] {
  return [...html.matchAll(/<link\b[^>]*>/g)].flatMap(([tag]) => {
    const attribute = (name: string) => new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1]
    const rel = attribute('rel')
    const blocks = rel === 'stylesheet' && attribute('media') !== 'print'
    const font = rel === 'preload' && attribute('as') === 'font'
    const href = attribute('href')
    return (blocks || font) && href !== undefined ? [href] : []
  })
}

test('blocking stylesheets and preloaded fonts delay the first paint, nothing else', () => {
  const html = [
    '<link rel="stylesheet" href="/a.css"><link href="/b.woff2" rel="preload" as="font" crossorigin>',
    '<link rel="stylesheet" media="print" href="/print.css"><link rel="modulepreload" href="/c.js">',
    '<link rel="preload" as="image" href="/d.png"><link rel="icon" href="/favicon.ico">',
  ].join('')
  expect(firstPaintFiles(html)).toEqual(['/a.css', '/b.woff2'])
})

/** The pages of a build whose first paint is over the budget, each with its bytes. */
export async function firstPaintOver(root: string): Promise<string[]> {
  const sizes = new Map<string, number>()
  const sizeOf = async (href: string) => {
    const size = sizes.get(href) ?? gzipSync(await Bun.file(join(root, href)).bytes()).length
    sizes.set(href, size)
    return size
  }
  const over: string[] = []
  for (const rel of await listFiles(root)) {
    if (!rel.endsWith('.html')) continue
    const html = await readText(root, rel)
    let size = gzipSync(html).length
    for (const href of firstPaintFiles(html)) size += await sizeOf(href)
    if (size > firstPaintBudgetBytes) over.push(`${rel}: ${size} bytes`)
  }
  return over
}

test('a preloaded font counts into the first paint of its page', async () => {
  const root = await mkdtemp(join(tmpdir(), 'fpp-first-paint-'))
  try {
    // Random bytes, which gzip cannot shrink: the font alone is over the budget.
    const font = new Uint8Array(randomBytes(firstPaintBudgetBytes + 1))
    await Bun.write(join(root, 'face.woff2'), font)
    await Bun.write(join(root, 'plain.html'), '<p>a</p>')
    await Bun.write(join(root, 'heavy.html'), '<link rel="preload" as="font" href="/face.woff2">')
    expect(await firstPaintOver(root)).toEqual([expect.stringContaining('heavy.html: ')])
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

describe.each(allOutputs)('page budget, build %s', (output) => {
  test('the statistics page is at most 30 kB gzip with its islands, in every language', async () => {
    const root = outputRoot(output)
    const pages = (await listFiles(root)).filter((rel) => /(?:^|\/)analytics\.html$/.test(rel))
    expect(pages).toContain('analytics.html')
    const sizes = await Promise.all(
      pages.map(async (rel) => [rel, gzipSync(await readText(root, rel)).length] as const),
    )
    expect(sizes.filter(([, size]) => size > statisticsBudgetBytes)).toEqual([])
  })

  test('HTML, blocking stylesheets and preloaded fonts of a page are at most 90 KiB gzip', async () => {
    expect(await firstPaintOver(outputRoot(output))).toEqual([])
  })

  test('every page is at most 22 kB gzip', async () => {
    const root = outputRoot(output)
    const over: string[] = []
    for (const rel of await listFiles(root)) {
      if (!rel.endsWith('.html')) continue
      // An island's own markup is outside the budget, its slot content is not (scripts/page-scripts.ts).
      const size = gzipSync(withoutLanguageLinks(outsideIslands(await readText(root, rel)))).length
      if (size > pageBudgetBytes) over.push(`${rel}: ${size} bytes`)
    }
    expect(over).toEqual([])
  })
})
