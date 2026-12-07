/**
 * The landing page as the HTML a reader with JavaScript off, or a crawler that runs none, receives (docs/v9/UX.md,
 * Being found): every heading, claim, tile sentence and answer is text in the page, and the three ways in are there.
 * What needs a browser (loading order, motion, the join field, Back to, landing_cta) is e2e/site/landing.e2e.ts.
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

describe.each(realOutputs)('the landing page, build %s', (output) => {
  test('every heading, claim, tile sentence, step and answer is text in the HTML', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const text = textOf(html)
    const tiles = [
      landing.features.reveal,
      landing.features.decks,
      landing.features.grow,
      landing.features.insights,
      landing.features.invite,
    ]
    const expected = [
      landing.hero.title,
      landing.hero.description,
      landing.hero.figure,
      landing.claims.heading,
      ...landing.claims.items.flatMap((item) => [item.claim, item.fact]),
      landing.features.heading,
      ...tiles.flatMap((tile) => [tile.title, tile.text]),
      landing.round.heading,
      ...landing.round.steps.flatMap((step) => [step.title, step.text]),
      landing.open.heading,
      landing.open.text,
      ...landing.questions.flatMap((item) => [item.question, item.answer]),
      landing.band.title,
    ]
    for (const words of expected) expect(text, words).toContain(words)
    for (const heading of [
      landing.claims.heading,
      landing.features.heading,
      landing.round.heading,
      landing.open.heading,
    ])
      expect(html).toMatch(
        new RegExp(`<h2[^>]*>${heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</h2>`),
      )
  })

  test('the three ways in are in the HTML: Start planning, the join field, and a link to /room', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    expect(html).toContain(`href="${landing.start.href}"`)
    expect(html).toMatch(/<form[^>]*action="\/room"[^>]*>[\s\S]*name="join"/)
    expect(html).toContain(`href="${landing.back.href}"`)
    expect(textOf(html)).toContain(landing.join.heading)
  })

  test('the hero ships its settled frame in the HTML, still', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    expect(html).toMatch(
      /data-hero[\s\S]*?<astro-island[^>]*client="visible"[\s\S]*?data-playing="false"/,
    )
  })
})
