import { translatedLocales } from '../src/lib/content-index.ts'
import { describe, expect, test } from 'bun:test'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { DECKS } from '@fpp/room-core/types'
import { guideClusters } from '../src/lib/entry-schema.ts'
import { formerGuideAnchors } from '../src/lib/guide-chapters.ts'
import {
  agreementByVoters,
  fibonacciShares,
  guidePeriod,
  withGuideFigures,
} from '../src/lib/guide-figures.ts'
import { strings } from '../src/strings.en.ts'
import {
  canonicalOf,
  idsOf,
  listFiles,
  metaOf,
  outputRoot,
  titleOf,
  readText,
  realOutputs,
  textOf,
  withoutLanguageLinks,
} from './output.ts'

const siteRoot = join(import.meta.dir, '..')
const v1Sources = join(import.meta.dir, 'fixtures', 'v1-guide')
const clusterFile = (id: string) => join(siteRoot, 'src', 'content', 'guides', `${id}.md`)
const pillarFile = join(siteRoot, 'src', 'content', 'pillar', 'guide.md')

/** Every id attribute v1's page and the components it renders write: id="x", id='x' or id={'x'}. */
function v1Ids(): string[] {
  const ids = new Set<string>()
  for (const name of readdirSync(v1Sources).filter((file) => file.endsWith('.txt'))) {
    const source = readFileSync(join(v1Sources, name), 'utf8')
    for (const match of source.matchAll(/\bid=(?:"([^"]+)"|'([^']+)'|\{['"`]([^'"`]+)['"`]\})/g))
      ids.add(match[1] ?? match[2] ?? match[3] ?? '')
  }
  return [...ids]
}

const unquote = (value: string) => value.replace(/^"(.*)"$/, '$1').replaceAll('\\"', '"')

/** The questions and answers of an entry's frontmatter, as the two-line YAML the content files use. */
function questionsOf(file: string): { question: string; answer: string }[] {
  const text = readFileSync(file, 'utf8')
  return [...text.matchAll(/^ {2}- question: (.*)\n {4}answer: (.*)$/gm)].map((match) => ({
    question: unquote(match[1] ?? ''),
    answer: unquote(match[2] ?? ''),
  }))
}

/** A frontmatter date of an entry's source, as the day it names. */
const dayOf = (source: string, field: 'published' | 'updated') =>
  new RegExp(`^${field}: (\\d{4}-\\d{2}-\\d{2})$`, 'm').exec(source)?.[1] ?? ''

/** The Markdown of an entry below its frontmatter. */
const bodyOf = (file: string) => readFileSync(file, 'utf8').replace(/^---\n[\s\S]*?\n---\n/, '')

/** The words a reader reads in Markdown: link addresses, table rules and markers are not words. */
const wordsOf = (markdown: string) =>
  markdown
    .replace(/\]\([^)]*\)/g, ']')
    .split(/\s+/)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length

/** The hrefs of a page that leave the site. */
const externalLinks = (html: string) => [
  ...new Set([...html.matchAll(/\shref="(https?:\/\/[^"]+)"/g)].map((match) => match[1] ?? '')),
]

describe.each(realOutputs)('the pillar guide, build %s', (output) => {
  test("keeps every id v1's page and its components render as an anchor", async () => {
    const ids = v1Ids()
    expect(ids).toContain('master-the-art-of-planning-poker')
    const html = await readText(outputRoot(output), 'guide.html')
    for (const id of ids) expect(idsOf(html).has(id), id).toBe(true)
  })

  test('keeps every heading of the earlier guide as an anchor, for the links to it', async () => {
    const ids = idsOf(await readText(outputRoot(output), 'guide.html'))
    for (const id of Object.keys(formerGuideAnchors)) expect(ids.has(id), id).toBe(true)
  })

  test("keeps v1's Fibonacci table as a table", async () => {
    const html = await readText(outputRoot(output), 'guide.html')
    const table = /<table[^>]*>(?:(?!<\/table>)[\s\S])*Story points<\/th>[\s\S]*?<\/table>/.exec(
      html,
    )?.[0]
    expect(table).toBeDefined()
    // The header and one row per card of the default deck, 1 to 21.
    expect(table?.match(/<tr/g)?.length).toBe(8)
    // Points are not hours, so the table maps no card to a duration.
    expect(html).not.toContain('Completion Time')
  })

  test('names the head term first in its title, before the brand', async () => {
    const title = titleOf(await readText(outputRoot(output), 'guide.html')) ?? ''
    expect(title.endsWith(strings.titleSuffix)).toBe(true)
    expect(title.toLowerCase().startsWith('planning poker')).toBe(true)
  })

  test('links every cluster page this build holds', async () => {
    const files = await listFiles(outputRoot(output))
    const html = await readText(outputRoot(output), 'guide.html')
    for (const id of guideClusters)
      expect(html.includes(`href="/guides/${id}"`), id).toBe(files.includes(`guides/${id}.html`))
  })

  test('prints its questions as visible text', async () => {
    const html = await readText(outputRoot(output), 'guide.html')
    const text = textOf(html)
    const questions = questionsOf(pillarFile)
    expect(questions.length).toBeGreaterThanOrEqual(3)
    expect(questions.length).toBeLessThanOrEqual(6)
    for (const { question, answer } of questions) {
      expect(text).toContain(question)
      expect(text).toContain(answer)
    }
  })

  test('has no external link that is not https', async () => {
    const html = await readText(outputRoot(output), 'guide.html')
    expect(html).not.toMatch(/\shref="http:\/\//)
  })
})

/** The page's article without its island (chapter 1's game, which waits for a touch) and without what only a picture says. */
const articleOf = (html: string) =>
  (/<article[\s\S]*<\/article>/.exec(html)?.[0] ?? '').replace(
    /<astro-island[\s\S]*?<\/astro-island>/g,
    '',
  )

describe.each(realOutputs)('the chapters of the guide, build %s', (output) => {
  const read = () => readText(outputRoot(output), 'guide.html')

  test('are eight and the background, each with a stage of its own', async () => {
    const chapters = (await read()).split(/data-chapter="/).slice(1)
    expect(chapters.map((chapter) => chapter.slice(0, chapter.indexOf('"')))).toEqual([
      'try-a-round',
      'how-a-round-runs',
      'why-cards-stay-hidden',
      'what-a-spread-tells-you',
      'which-cards-to-use',
      'points-hours-dates',
      'when-it-goes-wrong',
      'your-first-session',
      'background',
    ])
    for (const chapter of chapters)
      expect(chapter).toMatch(/<astro-island|<figure|<fieldset|<table|<ol|<details/)
  })

  test('hold one island, which loads the table only when a reader reaches for it', async () => {
    const article = /<article[\s\S]*<\/article>/.exec(await read())?.[0] ?? ''
    const islands = [...article.matchAll(/<astro-island[^>]*>/g)].map((match) => match[0])
    expect(islands).toHaveLength(1)
    expect(islands[0]).toContain('client="interaction"')
  })

  test('print our own figures from figures.json with their period, and no figure is left unfilled', async () => {
    const html = await read()
    const article = textOf(articleOf(html))
    for (const { text } of [...agreementByVoters, ...fibonacciShares])
      expect(article).toContain(text)
    expect(article.split(guidePeriod.text).length - 1).toBe(2)
    expect(/\{\{[\w-]+\}\}|<!-- stage:/.exec(articleOf(html))).toBeNull()
    const source = readFileSync(pillarFile, 'utf8')
    for (const { text } of agreementByVoters) expect(source).not.toContain(text)
  })

  // A drawn card is hidden from a screen reader, so each stands beside its value as text.
  test('say every card they draw in chapter 5, and the Markdown twin names the decks', async () => {
    const html = await read()
    const itemsOf = (list: RegExp) =>
      [...(list.exec(html)?.[1] ?? '').matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((item) =>
        textOf(
          (item[1] ?? '').replace(/<(\w+)[^>]*aria-hidden="true"[^>]*>[^<]*<\/\1>/g, ''),
        ).trim(),
      )
    expect(
      itemsOf(
        /<ol[^>]*aria-label="How often each Fibonacci card was picked"[^>]*>([\s\S]*?)<\/ol>/,
      ),
    ).toEqual(fibonacciShares.map(({ label, text }) => `${label}: ${text}`))
    const twin = await readText(outputRoot(output), 'guide.md')
    for (const id of ['modified-fibonacci', 'powers-of-two', 't-shirt'] as const) {
      const labels = DECKS[id].cards.map((card) => card.label)
      expect(itemsOf(new RegExp(`<ul data-deck="${id}"[^>]*>([\\s\\S]*?)</ul>`))).toEqual(labels)
      expect(twin).toContain(labels.join(', '))
    }
    expect(twin).toContain(DECKS.fibonacci.cards.map((card) => card.label).join(', '))
  })

  test('hold the sheet as one text to copy', async () => {
    const sheet = /<pre[^>]*>([\s\S]*?)<\/pre>/.exec(await read())?.[1] ?? ''
    for (const title of ['Before', 'For each story', 'When you are stuck'])
      expect(textOf(sheet)).toContain(title)
    expect(sheet.match(/☐/g)?.length).toBe(13)
  })
})

// The translations are the same page: the same chapters under the same ids, every figure filled, the same sheet.
describe.each(translatedLocales)('the guide in %s', (locale) => {
  const read = () => readText(outputRoot('beta'), `${locale}/guide.html`)

  test('has the chapters and anchors of the English one', async () => {
    const english = await readText(outputRoot('beta'), 'guide.html')
    const chaptersOf = (html: string) =>
      html
        .split(/data-chapter="/)
        .slice(1)
        .map((part) => part.slice(0, part.indexOf('"')))
    const html = await read()
    expect(chaptersOf(html)).toEqual(chaptersOf(english))
    for (const id of Object.keys(formerGuideAnchors)) expect(idsOf(html).has(id), id).toBe(true)
  })

  test('fills every figure and holds the sheet with its thirteen boxes', async () => {
    const html = await read()
    expect(/\{\{[\w-]+\}\}|<!-- stage:/.exec(articleOf(html))).toBeNull()
    expect((/<pre[^>]*>([\s\S]*?)<\/pre>/.exec(html)?.[1] ?? '').match(/☐/g)?.length).toBe(13)
  })
})

describe("the pillar guide's text", () => {
  const body = bodyOf(pillarFile)
  const [text = '', sources = ''] = body.split(/^### Sources$/m)

  // The owner's measure of 2026-12-22: 1,400 to 1,700 words in all. The stages and the questions add about 350.
  test('is short: at most 1,350 words under eight chapters and the background, sources apart', () => {
    const words = wordsOf(withGuideFigures(text).replace(/<!--[\s\S]*?-->/g, ''))
    expect(words).toBeGreaterThanOrEqual(1000)
    expect(words).toBeLessThanOrEqual(1350)
    expect(text.match(/^## /gm)?.length).toBe(9)
  })

  test('names scrum poker once, as the other name', () => {
    expect(body.match(/scrum poker/gi)?.length).toBe(1)
  })

  test('ends with its sources, each an https link, with the day they were read', () => {
    const updated = dayOf(readFileSync(pillarFile, 'utf8'), 'updated')
    expect(sources).toContain(`Read on ${updated}.`)
    const items = sources.split('\n').filter((line) => line.startsWith('- '))
    expect(items.length).toBeGreaterThanOrEqual(8)
    for (const item of items) expect(item).toMatch(/^- \[[^\]]+\]\(https:\/\/[^)\s]+\)$/)
    // Every outside address the text cites is listed there.
    const cited = [...body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((match) => match[1] ?? '')
    for (const address of cited) expect(items.join('\n')).toContain(`](${address})`)
  })
})

describe('the cluster guides', () => {
  const production = outputRoot('production')
  const beta = outputRoot('beta')

  test('are built in production and beta, each with its Markdown twin, and published', async () => {
    const prodFiles = await listFiles(production)
    const betaFiles = await listFiles(beta)
    for (const id of guideClusters) {
      expect(prodFiles).toContain(`guides/${id}.html`)
      expect(prodFiles).toContain(`guides/${id}.md`)
      expect(betaFiles).toContain(`guides/${id}.html`)
      expect(betaFiles).toContain(`guides/${id}.md`)
      const html = await readText(production, `guides/${id}.html`)
      expect(metaOf(html, 'robots')).toBe('index, follow')
      expect(html).not.toContain('Draft: this page is not published yet.')
      expect(canonicalOf(html)).toBe(`https://free-planning-poker.com/guides/${id}`)
      expect(readFileSync(clusterFile(id), 'utf8')).toMatch(/^draft: false$/m)
    }
  })

  test('have no index of their own: /guide lists them', async () => {
    const [prodFiles, betaFiles] = await Promise.all([listFiles(production), listFiles(beta)])
    expect(prodFiles).not.toContain('guides.html')
    expect(betaFiles).not.toContain('guides.html')
  })
  test('are linked from the pillar on beta, through the helper', async () => {
    const html = await readText(beta, 'guide.html')
    for (const id of guideClusters) expect(html).toContain(`href="/guides/${id}"`)
  })

  test.each(guideClusters)(
    '%s answers one question first, links the pillar and its siblings, and is dated',
    async (id) => {
      // The header's language menu names the page itself.
      const html = withoutLanguageLinks(await readText(beta, `guides/${id}.html`))
      const source = readFileSync(clusterFile(id), 'utf8')
      const published = dayOf(source, 'published')
      const updated = dayOf(source, 'updated')
      expect(updated >= published).toBe(true)
      expect(html).toContain(`<time datetime="${published}`)
      expect(html).toContain(`<time datetime="${updated}`)
      expect(html).toContain('href="/guide"')
      for (const sibling of guideClusters.filter((other) => other !== id))
        expect(html).toContain(`href="/guides/${sibling}"`)
      // The section navigation marks the page itself; no other link leads back to it, the list of its languages aside.
      const marked = new RegExp(`<a href="/guides/${id}" aria-current="page"`, 'g')
      expect(html.match(marked)?.length).toBe(1)
      const beside = html.replace(marked, '')
      expect(beside).not.toContain(`href="/guides/${id}"`)
      // The h1 asks the question: `title` is the search words (docs/v9/evidence/search-words/en.md).
      const title = (/^heading: (.*)$/m.exec(source) ?? /^title: (.*)$/m.exec(source))?.[1] ?? ''
      // A comparison is the question as a reader types it, without the mark.
      expect(title.endsWith('?') || title.includes(' vs ')).toBe(true)
      const firstParagraph =
        /<h1[^>]*>[^<]*<\/h1>[\s\S]*?<p>([\s\S]*?)<\/p>[\s\S]*?<p>([\s\S]*?)<\/p>/.exec(html)
      // The first paragraph of the body after the date line states the question the page answers.
      expect(firstParagraph?.[2]).toBeDefined()
      expect(textOf(firstParagraph?.[2] ?? '')).toContain('?')
    },
  )

  test.each(guideClusters)('%s prints three to six questions as visible text', async (id) => {
    const text = textOf(await readText(beta, `guides/${id}.html`))
    const questions = questionsOf(clusterFile(id))
    expect(questions.length).toBeGreaterThanOrEqual(3)
    expect(questions.length).toBeLessThanOrEqual(6)
    for (const { question, answer } of questions) {
      expect(text).toContain(question)
      expect(text).toContain(answer)
    }
  })

  test.each(guideClusters)('%s dates its sources and links each over https', async (id) => {
    const html = await readText(beta, `guides/${id}.html`)
    expect(textOf(html)).toContain(
      `Read on ${dayOf(readFileSync(clusterFile(id), 'utf8'), 'updated')}.`,
    )
    expect(externalLinks(html).length).toBeGreaterThanOrEqual(2)
    expect(html).not.toMatch(/\shref="http:\/\//)
  })
})
