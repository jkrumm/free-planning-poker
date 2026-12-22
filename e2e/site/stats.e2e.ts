/**
 * `/analytics` over the fixture snapshot (apps/site/test/fixtures/stats.json). That the figures are text in the HTML is
 * the site tier's test; what needs a browser is here.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page, type Route } from '@playwright/test'
import { origin, serve } from './serve.ts'

type Answer = { computedAt: string; totals: { rounds: number }; tablesOpen: number }

const fixture = JSON.parse(
  readFileSync(join(process.cwd(), 'apps/site/test/fixtures/stats.json'), 'utf8'),
) as Answer

const snapshotDate = 'Figures from Nov 30, 2026, 08:15 UTC'
const islands = ['figures', 'history', 'traffic', 'agreement', 'retention', 'cohorts', 'when']
const chunk = (name: string) => (path: string) =>
  path.startsWith(`/_astro/${name}.`) && path.endsWith('.js')

const away = (route: Route) => route.fulfill({ status: 503, body: '{"error":"unavailable"}' })

/** Opens the page, brings every island into view and waits until each is hydrated and the first request answered. */
async function readAll(page: Page, path = '/analytics'): Promise<void> {
  // The figures are in view at once, so their request is made while the page loads.
  const answered = page.waitForResponse(`${origin}/api/stats`)
  await page.goto(`${origin}${path}`)
  for (const name of islands) {
    await page.locator(`[data-stats="${name}"]`).scrollIntoViewIfNeeded()
    await expect(page.locator(`astro-island:has([data-stats="${name}"])[ssr]`)).toHaveCount(0)
  }
  await (await answered).finished()
  await page.waitForLoadState('networkidle')
}

/** The numbers of the page's text, without the drawings: a chart's axis ticks are its scale, not figures. */
async function numbersShown(page: Page): Promise<string[]> {
  const text = await page.locator('main').evaluate((main) => {
    const copy = main.cloneNode(true) as HTMLElement
    for (const node of copy.querySelectorAll('svg, script, style')) node.remove()
    const parts: string[] = []
    const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) parts.push(walker.currentNode.textContent ?? '')
    return parts.join(' ')
  })
  return [...new Set(text.match(/\d+(?:[.,:]\d+)*[kM]?%?/g) ?? [])]
}

test('no script of an island is requested before the island is visible', async ({ page }) => {
  // A fold in the figures, which the page opens with: every chart is below it.
  await page.setViewportSize({ width: 1280, height: 300 })
  const asked = await serve(page, away)
  await page.goto(`${origin}/analytics`, { waitUntil: 'networkidle' })
  await expect.poll(() => asked.some(chunk('figures'))).toBe(true)
  await page.waitForLoadState('networkidle')
  // Each island by the file its element names: the build cuts other chunks of the same name (basalt-ui's card words).
  expect(asked).not.toContain('/api/stats/history')
  expect(asked).not.toContain('/api/stats/traffic')
  for (const name of islands.slice(1)) {
    const island = page.locator(`astro-island:has([data-stats="${name}"])`)
    const file = await island.getAttribute('component-url')
    expect(file, name).toContain(`/_astro/${name}.`)
    expect(asked, name).not.toContain(file)
  }
  expect(asked.filter(chunk('bars')), 'bars').toEqual([])

  await page.locator('[data-stats="history"]').scrollIntoViewIfNeeded()
  await expect.poll(() => asked.some(chunk('history'))).toBe(true)
  await expect.poll(() => asked.filter((path) => path === '/api/stats/history')).toHaveLength(1)

  await page.locator('[data-stats="when"]').scrollIntoViewIfNeeded()
  await expect.poll(() => asked.some(chunk('when'))).toBe(true)
})

for (const [name, stats] of [
  ['answers 503', away],
  ['cannot be reached', (route: Route) => route.abort('connectionrefused')],
  ['answers something else', (route: Route) => route.fulfill({ body: '<!doctype html>' })],
] as const) {
  test(`when the API ${name}, every island keeps the snapshot's figures and date, and a series says it failed`, async ({
    browser,
    page,
  }) => {
    // The page as built from the snapshot, no script run: what the islands may show, and nothing else.
    const built = await browser.newContext({ javaScriptEnabled: false })
    const plain = await built.newPage()
    await serve(plain, away)
    await plain.goto(`${origin}/analytics`)
    const allowed = new Set(await numbersShown(plain))
    await built.close()

    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await serve(page, stats)
    const requested = page.waitForEvent('request', (request) =>
      request.url().endsWith('/api/stats'),
    )
    await page.goto(`${origin}/analytics`)
    for (const island of islands) {
      await page.locator(`[data-stats="${island}"]`).scrollIntoViewIfNeeded()
      await expect(page.locator(`astro-island:has([data-stats="${island}"])[ssr]`)).toHaveCount(0)
    }
    await requested
    await page.waitForLoadState('networkidle')

    await expect(page.locator('[data-stats="read-at"]')).toContainText(snapshotDate)
    await expect(page.locator('[data-stats="figures"]')).toContainText('48,213')
    await expect(page.locator('[data-stats="agreement"]')).toContainText('68%')
    for (const [island, message] of [
      ['history', 'The history could not be read.'],
      ['traffic', 'The visits could not be read.'],
      ['retention', 'The returning users could not be read.'],
      ['cohorts', 'The new voters could not be read.'],
    ] as const)
      await expect(page.locator(`[data-stats="${island}"]`), island).toContainText(message)
    expect((await numbersShown(page)).filter((number) => !allowed.has(number))).toEqual([])
    // A hydration mismatch would mean the island redrew something the build did not write.
    expect(errors).toEqual([])
  })
}

test('the islands share one request for the live figures, and ask again every 30 s', async ({
  page,
}) => {
  const live: Answer = {
    ...fixture,
    computedAt: '2026-12-02T17:40:00.000Z',
    totals: { ...fixture.totals, rounds: 50_001 },
    tablesOpen: 31,
  }
  let answer = live
  await page.clock.install()
  const asked = await serve(page, (route) => route.fulfill({ json: answer }))
  const requests = () => asked.filter((path) => path === '/api/stats').length
  await readAll(page)
  const readAt = page.locator('[data-stats="read-at"]')
  await expect(readAt).toContainText('Figures from Dec 2, 2026, 17:40 UTC')
  const figures = page.locator('[data-stats="figures"]')
  await expect(figures).toContainText('50,001')
  await expect(figures).toContainText('31')
  await expect(figures).not.toContainText('48,213')
  expect(requests()).toBe(1)

  answer = { ...live, computedAt: '2026-12-02T17:40:30.000Z', tablesOpen: 32 }
  await page.clock.fastForward(30_000)
  await expect(figures).toContainText('32')
  expect(requests()).toBe(2)
})

/** Two years from a Monday, to 2026-12-06: day n has n votes, 2n rounds, 3n new voters and 4n rooms. */
const DAYS = 728
const MONTHS = 24
const series = (scale: number) => Array.from({ length: DAYS }, (_, index) => scale * (index + 1))
const monthOf = (index: number) =>
  `${2024 + Math.floor((index + 11) / 12)}-${String(((index + 11) % 12) + 1).padStart(2, '0')}`
const history = {
  version: 1,
  computedAt: '2026-12-07T01:00:00.000Z',
  days: {
    from: '2024-12-09',
    votes: series(1),
    rounds: series(2),
    estimatorsNew: series(3),
    roomsCreated: series(4),
    estimatorsReturned: Array(DAYS).fill(1),
    roomsReturned: Array(DAYS).fill(1),
    estimatorsReturning30d: Array(DAYS).fill(512),
    roomsReturning30d: Array(DAYS).fill(64),
  },
  weeks: { from: '2024-12-09', estimatorsWtd: [], estimatorsWtdReturning: [] },
  // From December 2024 on, ten people a month, of whom two vote in each month after it.
  months: {
    from: '2024-12',
    size: Array(MONTHS + 1).fill(10),
    cohorts: Array.from({ length: MONTHS + 1 }, (_, own) => ({
      cohort: monthOf(own),
      active: Array.from({ length: MONTHS + 1 }, (__, month) =>
        month < own || month > own + 12 ? null : month === own ? 10 : 2,
      ),
    })),
  },
}

const TRAFFIC_DAYS = 365
/** A year of 40 visits a day, 28 from the day after the counter changed on. */
const traffic = {
  version: 1,
  computedAt: '2026-12-07T01:00:00.000Z',
  days: {
    from: '2025-12-07',
    pageViews: Array(TRAFFIC_DAYS).fill(100),
    visits: Array.from({ length: TRAFFIC_DAYS }, (_, index) => (index < 300 ? 40 : 28)),
  },
  switchedOn: '2026-10-02',
  countries: [
    { name: 'unknown', value: 500 },
    ...['IN', 'US', 'BR', 'DE', 'GB', 'CA', 'PL', 'NL', 'AR', 'RO', 'FR'].map((name, index) => ({
      name,
      value: 1100 - 100 * index,
    })),
    { name: 'other', value: 100 },
  ],
  devices: [
    { name: 'desktop', value: 9000 },
    { name: 'mobile', value: 990 },
    { name: 'tablet', value: 10 },
  ],
  sources: [
    { name: 'direct', value: 8000 },
    { name: 'search', value: 2000 },
  ],
  pages: [],
}
const noTraffic = {
  ...traffic,
  days: { from: null, pageViews: [], visits: [] },
  switchedOn: null,
  countries: [],
  devices: [],
  sources: [],
}

const json = (body: unknown) => (route: Route) => route.fulfill({ json: body })
const answered = (page: Page, build: 'fixture-production' | 'beta' = 'fixture-production') =>
  serve(page, json(fixture), build, json(history), json(traffic))

/** The text a chart gives a screen reader: its summary or its hidden table, never a drawing. */
const chartText = (page: Page, island: string) =>
  page.locator(`[data-stats="${island}"]`).evaluate((node) => node.textContent ?? '')

test('the history switches metric and range in place and is read once', async ({ page }) => {
  await page.clock.install()
  const asked = await answered(page)
  await readAll(page)
  const card = page.locator('[data-stats="history"]')
  // Twelve months first: the votes of the last 365 of 728 days, from its own first day.
  await expect(card).toContainText('199,290')
  await expect(card).toContainText('since Dec 7, 2025')
  await expect(card).toContainText('Votes per working day')
  await card.getByRole('button', { name: 'Rounds', exact: true }).click()
  await expect(card).toContainText('398,580')
  await card.getByRole('button', { name: '3 months', exact: true }).click()
  await expect(card).toContainText('since Sep 7, 2026')
  await card.getByRole('button', { name: 'All', exact: true }).click()
  await expect(card).toContainText('since Dec 9, 2024')
  await expect(card).toContainText('530,712')
  await expect(card).toContainText('Rounds per week')
  await expect(card).toContainText('Six-week average')
  // A month's rounds are its days', though a week of the bars spans two months.
  await expect.poll(() => chartText(page, 'history')).toContain('Nov 2026: 42,450')
  await page.clock.fastForward(60_000)
  expect(asked.filter((path) => path === '/api/stats/history')).toHaveLength(1)
})

test('the visits are read once, name the change of the counter and rank ten countries', async ({
  page,
}) => {
  const asked = await answered(page)
  await readAll(page)
  const island = page.locator('[data-stats="traffic"]')
  // 300 days of 40 and 65 of 28.
  await expect(island).toContainText('13,820')
  await expect(island).toContainText('Page views: 36,500')
  await expect(island).toContainText('New counter')
  await expect(island).toContainText('Since Oct 2, 2026 another counter runs.')
  await expect(island).toContainText('India')
  await expect(island).toContainText('Romania')
  // The eleventh country is in no row.
  await expect(island).not.toContainText('France')
  await expect(island).toContainText('Direct or unknown')
  await expect(island).toContainText('Computer')
  await expect(island).toContainText('<1%')
  expect(asked.filter((path) => path === '/api/stats/traffic')).toHaveLength(1)
})

test('an answer without a visit says so on every card of the visits', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await serve(page, json(fixture), 'fixture-production', json(history), json(noTraffic))
  await readAll(page)
  await expect(
    page.locator('[data-stats="traffic"]').getByText('No visits counted yet.'),
  ).toHaveCount(4)
  await expect(page.locator('[data-stats="history"]')).toContainText('199,290')
  expect(errors).toEqual([])
})

test('the returning users and rooms are two panes over one history read, and the switch adds them up', async ({
  page,
}) => {
  const asked = await answered(page)
  await readAll(page)
  const card = page.locator('[data-stats="retention"]')
  await expect(card).toContainText('Each day counts the 30 days before it')
  await expect.poll(() => chartText(page, 'retention')).toContain('Nov 2026: 512')
  await expect.poll(() => chartText(page, 'retention')).toContain('Nov 2026: 64')
  const reduce = card.getByRole('switch', { name: 'Rolling 30-day count' })
  await expect(reduce).toBeChecked()
  await reduce.click()
  await expect(reduce).not.toBeChecked()
  await expect(card).toContainText('Added up since the first day')
  await expect.poll(() => chartText(page, 'retention')).toContain('Dec 2026: 728')
  expect(asked.filter((path) => path === '/api/stats/history')).toHaveLength(1)
})

test('every chart gives a screen reader its values', async ({ page }) => {
  await answered(page)
  await readAll(page)
  const expected = {
    // 1 to 30 November 2026 are the days 693 to 722.
    history: ['Votes per month', 'Nov 2026: 21,225'],
    traffic: ['Visits per month', 'Nov 2026: 840', 'Page views per month', 'Nov 2026: 3,000'],
    agreement: ['One apart: 51%', '5–6: 11%', '5: 61,234, 28%'],
    cohorts: ['2025', '2026', '20%'],
    when: ['Rounds per weekday', 'Monday: '],
  }
  for (const [island, values] of Object.entries(expected))
    for (const value of values)
      await expect.poll(() => chartText(page, island), `${island}: ${value}`).toContain(value)
})

for (const [locale, words] of [
  ['de', ['Neue Abstimmende', 'Indien', '48.213']],
  ['es', ['Votantes nuevos', 'Estados Unidos']],
  ['fr', ['Nouveaux votants', 'Inde']],
  ['zh', ['新投票者', '印度']],
  ['pt-br', ['Novos votantes', 'Índia']],
] as const) {
  test(`the page in ${locale} hydrates without a mismatch and speaks one language`, async ({
    page,
  }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    // The beta build holds every language, from a snapshot of its own: the live answer replaces it.
    await answered(page, 'beta')
    await readAll(page, `/${locale}/analytics`)
    const main = page.locator('main')
    for (const word of words) await expect(main, word).toContainText(word)
    await expect(main).not.toContainText('Running total')
    await expect(main).not.toContainText('New voters')
    expect(errors).toEqual([])
  })
}

/** The most colourful drawn fill or line of an island, 0 to 255 from grey, and how many were read. */
async function colourOf(page: Page, island: string): Promise<{ marks: number; chroma: number }> {
  return page.locator(`[data-stats="${island}"] svg`).evaluateAll((drawings) => {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    let marks = 0
    let chroma = 0
    for (const node of drawings.flatMap((drawing) => [...drawing.querySelectorAll('rect, path')])) {
      for (const paint of [getComputedStyle(node).fill, getComputedStyle(node).stroke]) {
        if (canvas === null || paint === 'none' || paint.startsWith('url(')) continue
        // A canvas reads every colour notation the browser computes, `color(srgb …)` of a mix included.
        canvas.clearRect(0, 0, 1, 1)
        canvas.fillStyle = paint
        canvas.fillRect(0, 0, 1, 1)
        const [red = 0, green = 0, blue = 0, alpha = 0] = canvas.getImageData(0, 0, 1, 1).data
        if (alpha < 8) continue
        marks += 1
        chroma = Math.max(chroma, Math.max(red, green, blue) - Math.min(red, green, blue))
      }
    }
    return { marks, chroma }
  })
}

test('a chart wears the hue of what it counts, and the visits stay neutral', async ({ page }) => {
  await answered(page)
  await readAll(page)
  for (const island of ['history', 'agreement', 'retention', 'cohorts', 'when'])
    await expect.poll(async () => (await colourOf(page, island)).chroma, island).toBeGreaterThan(50)
  await expect.poll(async () => (await colourOf(page, 'traffic')).marks).toBeGreaterThan(1)
  // The inks of the token sheet are a warm or cool grey; the series colours are far past this.
  expect((await colourOf(page, 'traffic')).chroma).toBeLessThan(30)
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the page passes axe with every chart drawn, contrast included, in ${colorScheme}`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await answered(page)
    await readAll(page)
    const { violations } = await new AxeBuilder({ page }).include('main').analyze()
    expect(violations.map(({ id, nodes }) => [id, nodes.map((node) => node.html)])).toEqual([])
  })
}
