/**
 * The landing page as the HTML a reader with JavaScript off, or a crawler that runs none, receives (docs/v9/UX.md,
 * Being found): every heading, step, claim, row of the free tier and answer is text in the page, the game's table
 * stands in it before anyone has voted, and the two doors in are there. What needs a browser (loading order, the round,
 * motion, the join field, Back to, landing_cta) is e2e/site/landing.e2e.ts.
 */
import { describe, expect, test } from 'bun:test'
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

const escaped = (words: string) => words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

describe.each(realOutputs)('the landing page, build %s', (output) => {
  test('every heading, step, claim, free-tier row and answer is text in the HTML', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const text = textOf(html)
    const expected = [
      landing.hero.title,
      landing.hero.description,
      landing.round.heading,
      ...landing.round.steps.flatMap((step) => [step.title, step.text]),
      landing.open.heading,
      ...landing.open.items.flatMap((item) => [item.claim, item.fact, item.link.text]),
      landing.free.heading,
      ...landing.free.rows.flatMap((row) => [row.what, row.detail]),
      ...landing.questions.flatMap((item) => [item.question, item.answer]),
      landing.band.title,
      landing.join.heading,
    ]
    for (const words of expected) expect(text, words).toContain(words)
    for (const heading of [
      landing.round.heading,
      landing.open.heading,
      landing.free.heading,
      landing.band.title,
    ])
      expect(new RegExp(`<h2[^>]*>\\s*${escaped(heading)}\\s*</h2>`).test(html), heading).toBe(true)
  })

  test('the two doors are in the HTML: a start link, the join field and a link to /room', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    expect(html).toContain(`href="${landing.start.href}"`)
    expect(html).toMatch(/<form[^>]*action="\/room"[^>]*>[\s\S]*name="join"/)
    expect(html).toContain(`href="${landing.back.href}"`)
  })

  test('the game ships its table in the HTML, before anyone has voted, with the hand and the way past it', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    expect(html).toMatch(
      /data-hero[\s\S]*?<astro-island[^>]*client="visible"[\s\S]*?data-step="voting"/,
    )
    const text = textOf(html)
    expect(text).toContain(landing.demo.topics[0])
    expect(text).toContain(landing.game.skip)
    expect(html).toMatch(/aria-label="Vote 1"/)
  })
})
