/**
 * The landing page as the HTML a reader with JavaScript off, or a crawler that runs none, receives (docs/v9/UX.md,
 * Being found): every heading, claim, step and answer is text in the page, the ways in are there, the hero's game is the
 * real table waiting for the visitor's card, and every product shot is the real table's still frame. What needs a browser
 * (loading on reach, the round played, motion, the join field, Back to, landing_cta) is
 * e2e/site/landing.e2e.ts.
 */
import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { capture } from '../src/lib/reveal-capture.ts'
import { landing } from '../src/strings.landing.en.ts'
import { outputRoot, readText, realOutputs } from './output.ts'

const vsDir = join(import.meta.dir, '..', 'src', 'content', 'vs')

/** The sources of a comparison page's facts that answer a column of the landing page's table. */
const cellSources = (id: string): string[] =>
  readFileSync(join(vsDir, `${id}.md`), 'utf8')
    .split('\n  - topic: ')
    .filter((fact) => /\n {4}column: /.test(fact))
    .map((fact) => /\n {4}source: "([^"]+)"/.exec(fact)?.[1] ?? '')

const compareTable = (html: string) =>
  /<section[^>]*id="compare"[\s\S]*?<\/section>/.exec(html)?.[0] ?? ''

/** The page's text, tags removed and entities read, so a sentence is found however the markup splits it. */
const textOf = (html: string) =>
  html
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replaceAll('&#x27;', "'")
    .replaceAll('&#39;', "'")
    .replaceAll('&quot;', '"')
    .replaceAll('&amp;', '&')
    .replace(/\s+/g, ' ')

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const islands = (html: string) =>
  [...html.matchAll(/<astro-island\b[\s\S]*?<\/astro-island>/gi)].map((m) => m[0])
const features = Object.values(landing.features)

describe.each(realOutputs)('the landing page, build %s', (output) => {
  test('every heading, claim, step and answer is text in the HTML', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const text = textOf(html)
    const expected = [
      `${landing.hero.title} ${landing.hero.claim}`,
      landing.hero.friction,
      landing.game.pick,
      landing.game.skip,
      ...features.flatMap((feature) => [feature.title, feature.text]),
      landing.open.heading,
      landing.open.text,
      ...landing.open.kept.items,
      ...landing.open.never.items,
      ...landing.questions.flatMap((item) => [item.question, item.answer]),
      landing.band.title,
    ]
    for (const words of expected) expect(text, words).toContain(words)
    for (const heading of [
      ...features.map((feature) => feature.title),
      landing.open.heading,
      landing.questionsTitle,
      landing.band.title,
    ])
      expect(html).toMatch(new RegExp(`<h2[^>]*>\\s*${escape(heading)}\\s*</h2>`))
    const heading = /<h1[^>]*>[\s\S]*?<\/h1>/.exec(html)?.[0] ?? ''
    expect(textOf(heading).trim()).toBe(`${landing.hero.title} ${landing.hero.claim}`)
  })

  test('the first screen has one action, joining stays quiet and the facts stand under the table', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    // The join field is behind its link, and "Back to" waits for a device that has rooms.
    expect(html).toMatch(/<details[^>]*data-join[\s\S]*?<summary/)
    expect(html).toMatch(/<nav[^>]*data-back-rooms[^>]*hidden/)
    const facts = /<section[^>]*data-slot="site-facts"[\s\S]*?<\/section>/.exec(html)?.[0] ?? ''
    const text = textOf(facts)
    for (const words of [
      landing.facts.users,
      landing.facts.estimations,
      landing.facts.licence,
      '20,450',
      '170,444',
      '8.5.0',
      'AGPLv3',
    ])
      expect(text).toContain(words)
    expect(facts).toContain('href="https://free-planning-poker.com"')
    expect(html).toContain('<title>Free Planning Poker Online | No Sign-Up</title>')
  })

  test('the ways in are in the HTML: Start planning, the join field, and a link to /room', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    expect(html).toContain(`href="${landing.start.href}"`)
    expect(html).toMatch(/<form[^>]*action="\/room"[^>]*>[\s\S]*name="join"/)
    expect(html).toContain(`href="${landing.back.href}"`)
    expect(textOf(html)).toContain(landing.join.label)
  })

  test('the game and every product shot are islands that wait for a visitor, their HTML the table', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const [game, ...shots] = islands(html)
    // The hero's game and the two product sections; each loads its code only when a pointer, the keyboard or a finger
    // reaches it.
    expect(shots).toHaveLength(2)
    for (const island of [game, ...shots]) expect(island).toContain('client="interaction"')
    // The game: the first topic's table, the bots' cards down, the hand ready, and a way to skip the round.
    expect(html).toMatch(/data-hero[\s\S]*?<astro-island[^>]*client="interaction"[\s\S]*?data-game/)
    expect(game).toContain('data-step="voting"')
    expect(game?.match(/data-testid="card"/g)?.length).toBeGreaterThanOrEqual(9)
    expect(game).toContain(`href="${landing.game.start.href}"`)
    for (const shot of shots) expect(shot).toMatch(/data-playing="false"/)
  })

  test('no product picture appears in two sections', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    // The game plays a whole round; each section shows another part of the product: the result card alone, the
    // phone; the proof section's picture is the socket's messages, not a table.
    const drawn = islands(html)
      .slice(1)
      .map((shot) => [...new Set([...shot.matchAll(/data-size="(\w+)"/g)].map((m) => m[1]))])
    expect(drawn).toEqual([['card'], ['phone']])
  })

  test('the proof section prints the server messages and how to check them', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    // Up to the next section: the table in the picture is itself a <section>.
    const section = html.slice(html.indexOf('id="features"'), html.indexOf('id="result"'))
    const text = textOf(section)
    const voted = capture.before.find(
      (frame) => frame.frame === 'evt' && frame.type === 'poker.voted',
    )
    expect(text).toContain(JSON.stringify(voted))
    expect(text).toContain('"type":"poker.revealed"')
    expect(text).toContain(landing.features.table.proof.check)
  })

  test('the result card is drawn into the HTML, with no script that would move it there', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const result = /data-shot="result"[\s\S]*?<\/astro-island>/.exec(html)?.[0] ?? ''
    expect(result).toContain('data-slot="data-panel"')
    // The still chart is drawn at its box's width: scaled down from 640 its axis labels cannot be read.
    expect(result).toContain('viewBox="0 0 312 72"')
    for (const shot of islands(html)) {
      expect(shot).not.toContain('<template')
      expect(shot).not.toContain('<script')
      expect(shot).not.toContain('<!--$!-->')
    }
  })
})

describe('the free plans compared', () => {
  // A comparison page is a draft until the owner has read it: a build shows a tool's row only beside its page.
  test('production lists a tool only where it builds its comparison page', async () => {
    const root = outputRoot('production')
    const html = await readText(root, 'index.html')
    const table = compareTable(html)
    for (const id of Object.keys(landing.compare.tools)) {
      const built = await Bun.file(`${root}/vs/${id}.html`).exists()
      expect(table.includes(`href="/vs/${id}"`), id).toBe(built)
    }
  })

  test('beta lists every comparison page, each cell a link to the page it was read from', async () => {
    const html = await readText(outputRoot('beta'), 'index.html')
    const table = compareTable(html)
    const text = textOf(table)
    const ids = readdirSync(vsDir).map((file) => file.replace(/\.md$/, ''))
    expect(Object.keys(landing.compare.tools).toSorted()).toEqual(ids.toSorted())
    for (const [id, said] of Object.entries(landing.compare.tools)) {
      expect(table).toContain(`href="/vs/${id}"`)
      for (const cell of Object.values(said)) expect(text, cell).toContain(cell)
      const sources = cellSources(id)
      expect(sources).toHaveLength(Object.keys(said).length)
      for (const source of sources) expect(table, id).toContain(`href="${source}"`)
    }
    // No cell of the table stands without a link: ours included.
    const cells = [...table.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1] ?? '')
    expect(cells.filter((cell) => cell.trim() !== '' && !cell.includes('<a '))).toEqual([])
  })
})
