/**
 * The landing page as the HTML a reader with JavaScript off, or a crawler that runs none, receives (docs/v9/UX.md,
 * Being found): every heading, claim, step and answer is text in the page, the ways in are there, the hero's game is the
 * real table waiting for the visitor's card, and every product shot is the real table's still frame. What needs a browser
 * (loading on reach, the round played, motion, the join field, Back to, landing_cta) is
 * e2e/site/landing.e2e.ts.
 */
import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { LANDING_LANGUAGES } from '../src/data/landing-languages.ts'
import { landingStrings } from '../src/strings.landing.ts'
import { landing } from '../src/strings.landing.en.ts'
import { islands, outputRoot, readText, realOutputs } from './output.ts'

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
const { title: featuresTitle, text: featuresText, more, ...tiles } = landing.features

describe.each(realOutputs)('the landing page, build %s', (output) => {
  test('every heading, claim and card is text in the HTML', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const text = textOf(html)
    const headings = [
      featuresTitle,
      landing.privacy.title,
      landing.guide.title,
      landing.contact.title,
      landing.compare.heading,
      landing.close.title,
    ]
    const expected = [
      landing.hero.title,
      landing.hero.text,
      landing.hero.hint,
      landing.game.pick,
      landing.game.skip,
      featuresText,
      ...Object.values(tiles).flatMap((tile) => [tile.title, tile.text]),
      ...more.flatMap((item) => [item.title, item.text]),
      landing.privacy.text,
      ...headings,
    ]
    for (const words of expected) expect(text, words).toContain(words)
    for (const heading of headings) {
      expect(html).toMatch(new RegExp(`<h2[^>]*>\\s*${escape(heading)}\\s*</h2>`))
      expect(heading.split(' ').length, heading).toBeLessThanOrEqual(6)
      expect(heading.endsWith('.'), heading).toBe(false)
    }
    const h1 = /<h1[^>]*>[\s\S]*?<\/h1>/.exec(html)?.[0] ?? ''
    expect(textOf(h1).trim()).toBe(landing.hero.title)
  })

  test('the first screen has one action and joining stays quiet', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    // The join field is behind its link, and "Back to" waits for a device that has rooms.
    expect(html).toMatch(/<details[^>]*data-join[\s\S]*?<summary/)
    expect(html).toMatch(/<nav[^>]*data-back-rooms[^>]*hidden/)
    expect(html).toContain('<title>Free Planning Poker Online | No Sign-Up</title>')
  })

  // The owner cut the questions and the open-source tile (2026-12-16) and, before, version 1's figures.
  test('the sections of the page, with no questions, no figures and no cookie claim', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    for (const id of ['features', 'result', 'phone']) expect(html).toContain(`id="${id}"`)
    for (const gone of ['FAQPage', 'data-slot="site-facts"', '20,450', '170,444', '/api/ws'])
      expect(html).not.toContain(gone)
    expect(textOf(html)).not.toMatch(/no cookies?\b/i)
  })

  test('the ways in are in the HTML: Start planning, the join field, and a link to /room', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    expect(html).toContain(`href="${landing.start.href}"`)
    expect(html).toMatch(/<form[^>]*action="\/room"[^>]*>[\s\S]*name="join"/)
    expect(html).toContain(`href="${landing.back.href}"`)
    expect(textOf(html)).toContain(landing.join.label)
  })

  test('the hero has one pause control, pressed off, labelled in every built language', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const controls = html.match(/<button[^>]*data-motion-toggle[^>]*>/g) ?? []
    expect(controls).toHaveLength(1)
    expect(controls[0]).toContain('aria-pressed="false"')
    expect(html).toContain(landing.motion.pause)
    for (const { locale } of LANDING_LANGUAGES) {
      if (locale === 'en' || !existsSync(join(outputRoot(output), `${locale}.html`))) continue
      const page = await readText(outputRoot(output), `${locale}.html`)
      expect(page).toContain(landingStrings[locale].landing.motion.pause)
    }
  })

  test('the games, the result shot and the bento light are islands that wait, their HTML the table', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    // The bento light wraps the bento's tiles, so its island holds the two inside it.
    const names = [...html.matchAll(/<astro-island\b[^>]*>/gi)].map((m) => m[0])
    expect(names).toHaveLength(4)
    for (const [index, name] of ['game', 'spotlight', 'shot', 'game'].entries())
      expect(names[index]).toContain(`/_astro/${name}.`)
    for (const island of names) expect(island).toContain('client="interaction"')
    // The game: the first topic's table, the bots' cards down, the hand ready, and a way to skip the round.
    const game = islands(html)[0] ?? ''
    expect(html).toMatch(/data-hero[\s\S]*?<astro-island[^>]*client="interaction"[\s\S]*?data-game/)
    expect(game).toContain('data-step="voting"')
    expect(game.match(/data-testid="card"/g)?.length).toBeGreaterThanOrEqual(9)
    expect(game).toContain(`href="${landing.game.start.href}"`)
    // The Spotlight is read whole: its last tile comes after the islands it holds.
    expect(islands(html)[1]).toContain('data-tile="languages"')
  })

  test('the bento: twelve tiles under the pointer light, claiming only what v9 ships', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const start = html.search(/<astro-island\b[^>]*component-url="\/_astro\/spotlight\./)
    expect(start).toBeGreaterThan(-1)
    const bento = html.slice(start, html.indexOf('id="privacy"'))
    expect([...bento.matchAll(/data-tile="([a-z]+)"/g)].map((m) => m[1])).toEqual([
      'result',
      'phone',
      'tracker',
      'reactions',
      'lock',
      'decks',
      'more',
      'more',
      'more',
      'more',
      'more',
      'languages',
    ])
    const text = textOf(bento)
    const { tracker, lock, decks } = landing.features
    const titles = [...Object.values(tiles), ...more].map((tile) => tile.title)
    for (const words of [...titles, tracker.note, lock.label, ...decks.names])
      expect(text, words).toContain(words)
    for (const gone of ['Vote again', 'Sound on reveal', 'write back', 'writes back', 'synced'])
      expect(text).not.toContain(gone)
    const tile = (name: string) =>
      new RegExp(`data-tile="${name}"[\\s\\S]*?</article>`).exec(bento)?.[0] ?? ''
    expect(tile('tracker')).toContain('href="/docs/topics"')
    // The six languages in their own scripts, with no link: a draft translation has no production page.
    const names = [...tile('languages').matchAll(/<li\b[^>]*\blang="([^"]+)"[^>]*>([^<]+)</g)]
    expect(names.map((m) => [m[1], m[2]?.trim()])).toEqual(
      LANDING_LANGUAGES.map((language) => [language.tag, language.name]),
    )
    expect(tile('languages')).not.toContain('href')
  })

  test("the result shot draws the card alone, and the phone's game sits inside the phone frame", async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const result = /data-shot="result"[\s\S]*?<\/astro-island>/.exec(html)?.[0] ?? ''
    expect(result).toMatch(/data-playing="false"/)
    expect([...new Set([...result.matchAll(/data-size="(\w+)"/g)].map((m) => m[1]))]).toEqual([
      'card',
    ])
    expect(html).toMatch(/data-shot="phone"[\s\S]*?data-slot="site-phone-frame"[\s\S]*?data-game/)
  })

  test('the result card is drawn into the HTML, with no script that would move it there', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const result = /data-shot="result"[\s\S]*?<\/astro-island>/.exec(html)?.[0] ?? ''
    expect(result).toContain('data-slot="data-panel"')
    // The still chart is drawn at its box's width: scaled down from 640 its axis labels cannot be read.
    expect(result).toContain('viewBox="0 0 312 72"')
    for (const shot of [result, ...islands(html)]) {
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
    // The folder also holds one folder of translations per language.
    const ids = readdirSync(vsDir)
      .filter((file) => file.endsWith('.md'))
      .map((file) => file.replace(/\.md$/, ''))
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
