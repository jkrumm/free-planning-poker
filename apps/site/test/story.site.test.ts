/**
 * /how-it-is-built as it is built: everything it tells is in the HTML, so it reads without JavaScript, every figure is the one of
 * src/data/story.ts, and the pages that lead to it do. What its two islands do is e2e/site/story.e2e.ts.
 */
import { describe, expect, test } from 'bun:test'
import { claims, OPENING_SESSION, sources, story as figures } from '../src/data/story.ts'
import { story as words } from '../src/strings.story.en.ts'
import { sourceUrl } from '../src/components/story/source-url.ts'
import { figureText, filled } from '../src/components/story/words.ts'
import { allOutputs, listFiles, outputRoot, readText, textOf } from './output.ts'

const file = 'how-it-is-built.html'
const squash = (text: string) => text.replace(/\s+/g, ' ').trim()
/** The page's own part as a reader sees it. */
const mainOf = (html: string) => /<main\b[\s\S]*<\/main>/.exec(html)?.[0] ?? ''
const textIn = (html: string) =>
  squash(textOf(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ')))

describe.each(allOutputs)('how it is built, build %s', (output) => {
  const root = outputRoot(output)
  const read = async () => mainOf(await readText(root, file))

  test('has its eight parts: the opening and seven sections, each with its heading', async () => {
    const html = await read()
    const { receive, rules, simulator, swap, measured, limits, who } = words
    for (const { id, heading } of [receive, rules, simulator, swap, measured, limits, who]) {
      expect(html).toContain(`id="${id}"`)
      expect(html).toContain(`href="#${id}"`)
      expect(textIn(html)).toContain(heading)
    }
    expect(html.match(/<h1\b/g)).toHaveLength(1)
  })

  test('prints every sentence with its figures and leaves no placeholder', async () => {
    const text = textIn(await read())
    for (const sentence of [
      words.lead,
      ...words.simulator.text,
      words.swap.end,
      ...words.measured.text,
      ...words.limits.items.map((item) => item.text),
    ])
      expect(text).toContain(squash(filled(sentence)))
    for (const name of [
      'votes',
      'bun',
      'elysia',
      'effect',
      'fullRoom',
      'missed',
      'unsaved',
      'found',
    ] as const)
      expect(text).toContain(figureText(name))
    expect(text).not.toMatch(/\{\w+(?::\w+)?\}/)
  })

  test('shows a round before its reveal: the reader has the 8, the other null', async () => {
    const html = await read()
    const panes = [...html.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/g)].map((pre) =>
      squash(textOf(pre[1] ?? '')),
    )
    const [yours, theirs] = panes.filter((pane) => pane.startsWith('{'))
    const cards = (pane = '') =>
      (JSON.parse(pane) as { votes: { card: { label: string } | null }[] }).votes.map(
        (vote) => vote.card?.label ?? null,
      )
    expect(cards(yours)).toEqual([words.receive.card, null])
    expect(cards(theirs)).toEqual([null, words.receive.otherCard])
    expect(html).toContain(claims.hides.says[0])
  })

  test('draws the opening session with a server swap, and says how to run it in the repository', async () => {
    const text = textIn(await read())
    expect(text).toContain(`Session ${OPENING_SESSION}: `)
    expect(text).toContain(words.simulator.swap)
    expect(text).toContain(words.simulator.held)
    expect(text).toContain(`bun run sim --seed ${OPENING_SESSION}`)
  })

  test('links the files it speaks of', async () => {
    const html = await read()
    for (const path of Object.values(sources)) expect(html).toContain(`href="${sourceUrl(path)}"`)
  })

  test('is about 1,200 words', async () => {
    const html = (await read()).replace(/<(pre|svg)\b[\s\S]*?<\/\1>/g, ' ')
    const count = textIn(html)
      .split(' ')
      .filter((word) => /[\p{L}\p{N}]/u.test(word)).length
    expect(count).toBeGreaterThanOrEqual(1000)
    expect(count).toBeLessThanOrEqual(1300)
  })

  test('is linked from About, the footer of every page and the documentation index, in no header', async () => {
    const link = 'href="/how-it-is-built"'
    const about = mainOf(await readText(root, 'about.html'))
    expect(about).toContain(link)
    if ((await listFiles(root)).includes('docs.html'))
      expect(mainOf(await readText(root, 'docs.html'))).toContain(link)
    const html = await readText(root, file)
    expect(/<footer\b[\s\S]*<\/footer>/.exec(html)?.[0]).toContain(link)
    expect(/<header\b[\s\S]*?<\/header>/.exec(html)?.[0]).not.toContain(link)
  })
})

test('the opening leads with the measurement, and nobody says I', () => {
  expect(words.lead).toStartWith(
    'We replaced the server in the middle of a round and counted the votes',
  )
  expect(words.figures[0].figure).toBe('votes')
  expect(figures.votes.value).toBe(105_030)
  expect(JSON.stringify(words)).not.toMatch(/\bI\b/)
})
