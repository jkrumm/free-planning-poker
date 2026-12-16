import { describe, expect, test } from 'bun:test'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { guideClusters } from '../src/lib/entry-schema.ts'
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

  test("keeps v1's Fibonacci table as a table", async () => {
    const html = await readText(outputRoot(output), 'guide.html')
    expect(html).toContain('<th>Story Points</th>')
    // The header and one row per card of the default deck, 1 to 21.
    expect(html.match(/<tr>/g)?.length).toBe(8)
    // Points are not hours, so the table maps no card to a duration.
    expect(html).not.toContain('Completion Time')
  })

  test('names the head term in its title, after the brand', async () => {
    const title = titleOf(await readText(outputRoot(output), 'guide.html')) ?? ''
    expect(title.startsWith(strings.titlePrefix)).toBe(true)
    expect(title.slice(strings.titlePrefix.length).toLowerCase()).toContain('planning poker')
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

describe("the pillar guide's text", () => {
  const body = bodyOf(pillarFile)
  const parts = body.split(/^## /m)
  const sources = parts.at(-1) ?? ''

  test('is a complete guide: at least 1,500 words under at least six headings, sources apart', () => {
    const text = parts.slice(0, -1)
    expect(wordsOf(text.join('\n'))).toBeGreaterThanOrEqual(1500)
    expect(text.length - 1).toBeGreaterThanOrEqual(6)
  })

  test('names scrum poker once, as the other name', () => {
    expect(body.match(/scrum poker/gi)?.length).toBe(1)
  })

  test('ends with its sources, each an https link, with the day they were read', () => {
    expect(sources.startsWith('Sources\n')).toBe(true)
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

  test('the production guides index lists every cluster guide', async () => {
    const index = await readText(production, 'guides.html')
    for (const id of guideClusters) expect(index).toContain(`href="/guides/${id}"`)
  })
  test('are linked from the pillar on beta, through the helper', async () => {
    const html = await readText(beta, 'guide.html')
    for (const id of guideClusters) expect(html).toContain(`href="/guides/${id}"`)
  })

  test.each(guideClusters)(
    '%s answers one question first, links the pillar and its siblings, and is dated',
    async (id) => {
      const html = await readText(beta, `guides/${id}.html`)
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
      const beside = html.replace(marked, '').replace(/<nav [^>]*data-languages[\s\S]*?<\/nav>/, '')
      expect(beside).not.toContain(`href="/guides/${id}"`)
      const title = /^title: (.*)$/m.exec(source)?.[1] ?? ''
      expect(title.endsWith('?')).toBe(true)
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
