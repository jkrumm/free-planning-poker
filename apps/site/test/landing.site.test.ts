/**
 * The landing page as the HTML a reader with JavaScript off, or a crawler that runs none, receives (docs/v9/UX.md,
 * Being found): every heading, claim, step and answer is text in the page, the ways in are there, and every product
 * shot is the real table's still frame. What needs a browser (loading on reach, motion, the film, the join field, Back
 * to, landing_cta) is e2e/site/landing.e2e.ts.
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

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const islands = (html: string) =>
  [...html.matchAll(/<astro-island\b[\s\S]*?<\/astro-island>/gi)].map((m) => m[0])
const features = Object.values(landing.features)

describe.each(realOutputs)('the landing page, build %s', (output) => {
  test('every heading, claim, step and answer is text in the HTML', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const text = textOf(html)
    const expected = [
      landing.hero.title,
      landing.hero.description,
      landing.hero.figure,
      ...features.flatMap((feature) => [feature.title, feature.text]),
      landing.film.heading,
      ...landing.film.steps.flatMap((step) => [step.title, step.text]),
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
      landing.film.heading,
      landing.open.heading,
      landing.questionsTitle,
      landing.band.title,
    ])
      expect(html).toMatch(new RegExp(`<h2[^>]*>\\s*${escape(heading)}\\s*</h2>`))
    expect(html).toMatch(new RegExp(`<h1[^>]*>${escape(landing.hero.title)}</h1>`))
  })

  test('the ways in are in the HTML: Start planning, the join field, and a link to /room', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    expect(html).toContain(`href="${landing.start.href}"`)
    expect(html).toMatch(/<form[^>]*action="\/room"[^>]*>[\s\S]*name="join"/)
    expect(html).toContain(`href="${landing.back.href}"`)
    expect(textOf(html)).toContain(landing.join.label)
  })

  test('every product shot is an island that waits for a visitor, its HTML the still frame', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const shots = islands(html)
    // The hero and the four sections; each loads its code only when a pointer, the keyboard or a finger reaches it.
    expect(shots).toHaveLength(5)
    for (const shot of shots) {
      expect(shot).toContain('client="interaction"')
      expect(shot).toMatch(/data-playing="false"/)
    }
    expect(html).toMatch(
      /data-hero[\s\S]*?<astro-island[^>]*client="interaction"[\s\S]*?data-playing="false"/,
    )
  })

  test('the result card is drawn into the HTML, with no script that would move it there', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const [hero] = islands(html)
    expect(hero).toContain('data-slot="data-panel"')
    for (const shot of islands(html)) {
      expect(shot).not.toContain('<template')
      expect(shot).not.toContain('<script')
      expect(shot).not.toContain('<!--$!-->')
    }
  })

  test('the film is the table at three moments, drawn at build time, outside every island', async () => {
    const html = await readText(outputRoot(output), 'index.html')
    const film = /<section[^>]*data-film[\s\S]*?<\/ol>/.exec(html)?.[0] ?? ''
    expect(film).not.toContain('<astro-island')
    expect(film.match(/data-frame="/g)).toHaveLength(landing.film.steps.length)
  })
})

describe('the free plans compared', () => {
  // A comparison page is a draft until the owner has read it, so production shows no tool's row and beta all five.
  test('production names no compared tool', async () => {
    const html = await readText(outputRoot('production'), 'index.html')
    expect(html).not.toContain('id="compare"')
  })

  test('beta lists every comparison page with its free plan and where it is ahead', async () => {
    const html = await readText(outputRoot('beta'), 'index.html')
    const table = /<section[^>]*id="compare"[\s\S]*?<\/section>/.exec(html)?.[0] ?? ''
    const text = textOf(table)
    for (const [id, said] of Object.entries(landing.compare.tools)) {
      expect(table).toContain(`href="/vs/${id}"`)
      for (const cell of [said.free, said.ahead]) expect(text, cell).toContain(cell)
    }
  })
})
