/**
 * The landing page as the HTML a reader with JavaScript off, or a crawler that runs none, receives (docs/v9/UX.md,
 * Being found): every heading, step, fact, feature, limit and answer is text in the page, the two ways in are there,
 * the hero's table stands in the HTML at the visitor's turn, and the walkthrough's tables stand at their steps. What needs a browser (loading order, playing the table, the scroll-driven walkthrough, the join field, Back
 * to, landing_cta) is e2e/site/landing.e2e.ts.
 */
import { describe, expect, test } from 'bun:test'
import { LIMITS } from '@fpp/room-core/types'
import { formatMessage } from '../src/components/landing/icu.ts'
import { landing } from '../src/strings.landing.en.ts'
import { outputRoot, readText, realOutputs } from './output.ts'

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

const limits = { players: LIMITS.players, spectators: LIMITS.spectators, topics: LIMITS.openTopics }
const say = (template: string) => formatMessage(template, limits, 'en')
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

describe.each(realOutputs)('the landing page, build %s', (output) => {
  const read = () => readText(outputRoot(output), 'index.html')

  test('every heading, step, fact, feature, limit and answer is text in the HTML', async () => {
    const html = await read()
    const text = textOf(html)
    const expected = [
      landing.hero.title,
      landing.hero.description,
      landing.hero.noSignup,
      landing.play.turn,
      landing.walk.heading,
      ...landing.walk.steps.flatMap((step) => [step.title, step.text]),
      landing.hidden.heading,
      landing.hidden.text,
      landing.hidden.loud.note,
      landing.hidden.down.note,
      landing.hidden.server,
      landing.trust.heading,
      ...landing.trust.items.flatMap((item) => [item.fact, item.text, item.link.text]),
      landing.depth.heading,
      ...landing.depth.items.flatMap((item) => [say(item.title), say(item.text)]),
      landing.free.heading,
      ...landing.free.rows.flatMap((row) => [row.what, say(row.limit)]),
      ...landing.questions.flatMap((item) => [item.question, say(item.answer)]),
      landing.band.title,
    ]
    for (const words of expected) expect(text, words).toContain(words)
    for (const heading of [
      landing.walk.heading,
      landing.hidden.heading,
      landing.trust.heading,
      landing.depth.heading,
      landing.free.heading,
      landing.band.title,
    ])
      expect(html).toMatch(new RegExp(`<h2[^>]*>${escape(heading)}</h2>`))
  })

  test("a number the page states is the room's own limit, never a word of the page", () => {
    expect(say(landing.free.rows[2]!.limit)).toBe(
      `${LIMITS.players} per room, plus ${LIMITS.spectators} spectators`,
    )
    for (const row of landing.free.rows)
      expect(row.limit, row.what).not.toMatch(/\b(?:30|20|200)\b/)
    for (const item of landing.depth.items)
      expect(item.title + item.text).not.toMatch(/\b(?:30|20|200)\b/)
  })

  test('the two ways in are in the HTML: Start a table, and the join field', async () => {
    const html = await read()
    expect(html).toContain(`href="${landing.start.href}"`)
    expect(html).toMatch(/<form[^>]*action="\/room"[^>]*>[\s\S]*name="join"/)
    expect(html).toContain(`href="${landing.back.href}"`)
    expect(textOf(html)).toContain(landing.join.door)
  })

  test("the hero holds its table at the visitor's turn, in both sizes, each an island of its own", async () => {
    const html = await read()
    const hero = html.slice(html.indexOf('data-hero'), html.indexOf('id="how-it-works"'))
    const islands = [...hero.matchAll(/<astro-island[^>]*client="visible"[^>]*>/g)]
    expect(islands).toHaveLength(2)
    expect(hero).toMatch(/data-layout="wide"[^>]*data-round="1"[^>]*data-revealed="false"/)
    expect(hero).toMatch(/data-layout="tall"[^>]*data-round="1"[^>]*data-revealed="false"/)
  })

  test('the walkthrough and the closing table stand in the HTML at their steps, each an island of its own', async () => {
    const html = await read()
    const walk = html.slice(html.indexOf('id="how-it-works"'), html.indexOf('id="hidden-title"'))
    expect([...walk.matchAll(/<figure[^>]*aria-labelledby="walk-\d"/g)]).toHaveLength(
      landing.walk.steps.length,
    )
    expect([...walk.matchAll(/<astro-island[^>]*client="visible"/g)]).toHaveLength(
      landing.walk.steps.length,
    )
    expect(walk).toContain('inert')
    const band = html.slice(html.indexOf('data-cta="footer"'), html.indexOf('</main>'))
    expect([...band.matchAll(/<astro-island[^>]*client="visible"/g)]).toHaveLength(1)
  })
})
