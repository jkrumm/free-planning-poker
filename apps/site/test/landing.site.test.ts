/**
 * The landing page as the HTML a reader with JavaScript off, or a crawler that runs none, receives (docs/v9/UX.md,
 * Being found): every heading and claim is text in the page, the ways in are there, the demo is the real table, the
 * result card its still frame, and the totals are the snapshot's. What needs a browser (loading on reach, the round
 * played, motion, the join field, Back to, landing_cta) is e2e/site/landing.e2e.ts.
 */
import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { THEMED_DECK_IDS, THEMED_DECKS } from '@fpp/room-core/themed-decks'
import { LANDING_LANGUAGES } from '../src/data/landing-languages.ts'
import { landingStrings } from '../src/strings.landing.ts'
import { landing } from '../src/strings.landing.en.ts'
import { islands, outputRoot, readText, realOutputs } from './output.ts'

const vsDir = join(import.meta.dir, '..', 'src', 'content', 'vs')

/** The sources of a comparison page's facts that answer a column of the landing page's table (not "ahead", v44). */
const cellSources = (id: string): string[] =>
  readFileSync(join(vsDir, `${id}.md`), 'utf8')
    .split('\n  - topic: ')
    .filter((fact) => /\n {4}column: /.test(fact) && !/\n {4}column: ahead\b/.test(fact))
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
const { title: featuresTitle, ...tiles } = landing.features
const headings = [
  featuresTitle,
  landing.deck.title,
  landing.devices.title,
  landing.tickets.title,
  landing.open.title,
  landing.guide.title,
  landing.contact.title,
  landing.compare.heading,
  landing.close.title,
]

// The beta build holds all six languages, drafts included.
test.each([...LANDING_LANGUAGES])(
  '$tag counts its totals up with its own separator',
  async (language) => {
    const file = language.locale === 'en' ? 'index.html' : `${language.locale}.html`
    const html = await readText(outputRoot('beta'), file)
    const separator = new Intl.NumberFormat(language.tag).format(1_000_000).charAt(1)
    // basalt's counter-style draws a comma; a page with another separator redefines it.
    const drawn = /@counter-style basalt-count-separator\s*\{[^}]*symbols:\s*"([^"]*)"/.exec(
      html,
    )?.[1]
    expect(drawn ?? ',').toBe(separator)
    for (const [, count, text] of html.matchAll(/class="count-up" style="--count:(\d+)">([^<]+)</g))
      expect(text).toBe(
        new Intl.NumberFormat(language.tag, { useGrouping: 'always' }).format(Number(count)),
      )
  },
)

test.each(LANDING_LANGUAGES.filter((language) => language.locale !== 'en'))(
  'the islands of $tag say no English word of basalt-ui, and no chart sentence',
  async (language) => {
    const html = await readText(outputRoot('beta'), `${language.locale}.html`)
    const drawn = islands(html).join('')
    expect(drawn).toContain('<table')
    // The chart engine's role description ("chart") is in no pack of basalt-ui, so it is not held here.
    const english = ['aria-label="Resize ', 'data-basalt-chart-summary']
    expect(english.filter((word) => drawn.includes(word))).toEqual([])
  },
)

describe.each(realOutputs)('the landing page, build %s', (output) => {
  test('every heading, claim and card is text in the HTML', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const text = textOf(html)
    const expected = [
      landing.hero.text,
      landing.proof.caption,
      landing.live.tag,
      ...Object.values(tiles).flatMap((tile) => [tile.title, tile.text]),
      landing.deck.text,
      landing.devices.text,
      landing.tickets.text,
      landing.tickets.in.title,
      landing.tickets.out.title,
      landing.tickets.planned.text,
      landing.open.text,
      ...landing.open.items.map((item) => item.title),
      landing.close.text,
      ...headings,
    ]
    for (const words of expected) expect(text, words).toContain(words)
    for (const heading of headings) {
      expect(html).toMatch(new RegExp(`<h2[^>]*>\\s*${escape(heading)}\\s*</h2>`))
      expect(heading.split(' ').length, heading).toBeLessThanOrEqual(6)
      expect(heading.endsWith('.'), heading).toBe(false)
    }
    // The app icon leads the wordmark, then the promise.
    const h1 = /<h1[^>]*>[\s\S]*?<\/h1>/.exec(html)?.[0] ?? ''
    expect(h1).toContain('src="/favicon.svg"')
    expect(textOf(h1).trim()).toBe(`${landing.hero.mark} ${landing.hero.line}`)
  })

  test('no copy says "play" (v34)', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    // The page outside its islands, whose tables speak the room's own catalogue.
    const page = html.replace(/<astro-island\b[\s\S]*?<\/astro-island>/g, ' ')
    expect(textOf(page)).not.toMatch(/\bplay/i)
  })

  test('the first screen has one action and joining stays quiet', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    // The join field is behind its button, and "Back to" waits for a device that has rooms, its line held open.
    expect(html).toMatch(/<details[^>]*data-join[\s\S]*?<summary/)
    expect(html).toMatch(/<nav[^>]*data-back-rooms[^>]*hidden/)
    expect(html).toContain('<title>Free Planning Poker Online | Scrum Poker, No Sign-Up</title>')
  })

  test('the sections of the page, with no questions and no cookie claim', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    // #features and #privacy are v1's anchors.
    for (const id of ['features', 'deck', 'devices', 'tickets', 'privacy'])
      expect(html).toContain(`id="${id}"`)
    for (const gone of ['FAQPage', 'data-slot="site-facts"', '/api/ws'])
      expect(html).not.toContain(gone)
    // Hero and close both draw basalt-ui's spotlight: page.astro puts its class on each band's sky.
    expect(html.match(/class="[^"]*\bspotlight\b/g)).toHaveLength(2)
    expect(textOf(html)).not.toMatch(/no cookies?\b/i)
  })

  test("the totals are the snapshot's, each one count-up over its whole figure", async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const proof = /<dl>[\s\S]*?<\/dl>/.exec(html)?.[0] ?? ''
    const snapshot = JSON.parse(await readText(outputRoot(output), 'analytics.json')) as {
      totals: { users?: number }
    }
    // Users shows once the API answers it, so it follows the snapshot of the build.
    const answered = snapshot.totals.users !== undefined
    expect(textOf(proof).includes(landing.proof.users)).toBe(answered)
    expect(textOf(proof)).toContain(landing.proof.estimates)
    const figures = [...proof.matchAll(/<dd>([\s\S]*?)<\/dd>/g)].map((m) => m[1] ?? '')
    expect(figures).toHaveLength(answered ? 2 : 1)
    for (const figure of figures) {
      const counted = /^<span class="count-up" style="--count:(\d+)">([^<]+)<\/span>$/.exec(figure)
      expect(counted?.[2], figure).toMatch(/^\d{1,3}(?:,\d{3})+$/)
      expect(counted?.[2]?.replaceAll(',', '')).toBe(counted?.[1] ?? '')
    }
  })

  test('the ways in are in the HTML: Start planning and the join field, which goes to /room', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    expect(html).toContain(`href="${landing.start.href}"`)
    expect(html).toMatch(/<form[^>]*action="\/room"[^>]*>[\s\S]*name="join"/)
    expect(textOf(html)).toContain(landing.join.label)
  })

  test('one quiet pause control, pressed off, labelled in every built language', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const controls = html.match(/<button[^>]*data-motion-toggle[^>]*>/g) ?? []
    expect(controls).toHaveLength(1)
    expect(controls[0]).toContain('aria-pressed="false"')
    expect(controls[0]).toContain(' hidden')
    expect(html).toContain(landing.motion.pause)
    for (const { locale } of LANDING_LANGUAGES) {
      if (locale === 'en' || !existsSync(join(outputRoot(output), `${locale}.html`))) continue
      const page = await readText(outputRoot(output), `${locale}.html`)
      expect(page).toContain(landingStrings[locale].landing.motion.pause)
    }
  })

  test('the demo runs when the page is idle; the result card and the phone wait for a visitor', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const names = [...html.matchAll(/<astro-island\b[^>]*>/gi)].map((m) => m[0])
    expect(names).toHaveLength(3)
    for (const [index, [name, client]] of [
      ['game', 'idle'],
      ['shot', 'interaction'],
      ['game', 'interaction'],
    ].entries()) {
      expect(names[index]).toContain(`/_astro/${name}.`)
      expect(names[index]).toContain(`client="${client}"`)
    }
    // The demo: the first topic's table, the bots' cards down, the hand ready, and no bar under it.
    const game = islands(html)[0] ?? ''
    expect(html).toMatch(/data-hero[\s\S]*?<astro-island[^>]*client="idle"[\s\S]*?data-game/)
    expect(game).toContain('data-step="voting"')
    expect(game.match(/data-testid="card"/g)?.length).toBeGreaterThanOrEqual(9)
    expect(game).not.toContain('href="/room/new"')
    expect(html).toMatch(
      /data-shot="phone"[\s\S]*?<astro-island[^>]*client="interaction"[\s\S]*?data-game/,
    )
  })

  test('the bento: nine tiles under the pointer light, claiming only what v9 ships', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const bento = /<div[^>]*data-basalt-follow[\s\S]*?id="deck"/.exec(html)?.[0] ?? ''
    expect(
      [...bento.matchAll(/<article class="border-light" data-tile="([a-z]+)"/g)].map((m) => m[1]),
    ).toEqual([
      'result',
      'link',
      'decks',
      'topics',
      'reactions',
      'lock',
      'spectators',
      'timer',
      'languages',
    ])
    const text = textOf(bento)
    for (const words of [...Object.values(tiles).map((tile) => tile.title), ...tiles.decks.names])
      expect(text, words).toContain(words)
    for (const gone of ['Sound on reveal', 'write back', 'writes back', 'synced'])
      expect(text).not.toContain(gone)
    const tile = (name: string) =>
      new RegExp(`data-tile="${name}"[\\s\\S]*?</article>`).exec(bento)?.[0] ?? ''
    // The six languages in their own scripts, with no link: a draft translation has no production page.
    const names = [...tile('languages').matchAll(/<li\b[^>]*\blang="([^"]+)"[^>]*>([^<]+)</g)]
    expect(names.map((m) => [m[1], m[2]?.trim()])).toEqual(
      LANDING_LANGUAGES.map((language) => [language.tag, language.name]),
    )
    expect(tile('languages')).not.toContain('href')
  })

  test('the own decks are typed as the room takes them, each one family of emoji', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const section = /<section[^>]*id="deck"[\s\S]*?<\/section>/.exec(html)?.[0] ?? ''
    for (const id of THEMED_DECK_IDS) {
      expect(textOf(section)).toContain(landing.deck.examples[id])
      expect(textOf(section)).toContain(
        THEMED_DECKS[id].cards.map((card) => `${card.label}=${card.value}`).join(' '),
      )
    }
  })

  test('the result card is drawn into the HTML, with no script that would move it there', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    // The island itself: Astro writes the interaction directive's script just before the first such island.
    const result =
      /data-shot="result"[\s\S]*?(<astro-island[\s\S]*?<\/astro-island>)/.exec(html)?.[1] ?? ''
    expect(result).toMatch(/data-playing="false"/)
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
    const table = compareTable(await readText(root, 'index.html'))
    for (const id of Object.keys(landing.compare.tools)) {
      const built = await Bun.file(`${root}/vs/${id}.html`).exists()
      expect(table.includes(`href="/vs/${id}"`), id).toBe(built)
    }
  })

  test('beta lists every comparison page, each cell a link to the page it was read from', async () => {
    const table = compareTable(await readText(outputRoot('beta'), 'index.html'))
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
    // No cell of the table stands without a link, ours included, and no column says what the others do better.
    const cells = [...table.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)].map((m) => m[1] ?? '')
    expect(cells.filter((cell) => !cell.includes('<a '))).toEqual([])
    expect(table).not.toContain('Ahead of us on')
  })
})
