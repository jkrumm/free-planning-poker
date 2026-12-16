/**
 * `/analytics` over the fixture snapshot (apps/site/test/fixtures/stats.json). That the figures are text in the HTML is
 * the site tier's test; what needs a browser is here.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page, type Route } from '@playwright/test'
import { origin, serve } from './serve.ts'

type Answer = { computedAt: string; totals: { rounds: number }; tablesOpen: number }

const fixture = JSON.parse(
  readFileSync(join(process.cwd(), 'apps/site/test/fixtures/stats.json'), 'utf8'),
) as Answer

const snapshotDate = 'Figures from Nov 30, 2026, 08:15 UTC'
const islands = ['figures', 'history', 'retention', 'cohorts', 'cards', 'when']
const chunk = (name: string) => (path: string) =>
  path.startsWith(`/_astro/${name}.`) && path.endsWith('.js')

const away = (route: Route) => route.fulfill({ status: 503, body: '{"error":"unavailable"}' })

/** Opens the page, brings every island into view and waits until each is hydrated and the first request answered. */
async function readAll(page: Page): Promise<void> {
  // The figures are in view at once, so their request is made while the page loads.
  const answered = page.waitForResponse(`${origin}/api/stats`)
  await page.goto(`${origin}/analytics`)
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
  for (const name of ['history', 'retention', 'cohorts', 'cards', 'when']) {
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
  test(`when the API ${name}, every island keeps the snapshot's figures and date`, async ({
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

/** Sixty days from a Monday: day n has n votes, 2n rounds, 3n new users and 4n rooms. */
const history = {
  version: 1,
  computedAt: '2026-12-02T17:40:00.000Z',
  days: {
    from: '2026-10-05',
    votes: Array.from({ length: 60 }, (_, index) => index + 1),
    rounds: Array.from({ length: 60 }, (_, index) => 2 * (index + 1)),
    estimatorsNew: Array.from({ length: 60 }, (_, index) => 3 * (index + 1)),
    roomsCreated: Array.from({ length: 60 }, (_, index) => 4 * (index + 1)),
    estimatorsReturned: Array(60).fill(1),
    roomsReturned: Array(60).fill(1),
    estimatorsReturning30d: Array(60).fill(5),
    roomsReturning30d: Array(60).fill(2),
  },
  weeks: { from: '2026-10-05', estimatorsWtd: [10, 0, 8], estimatorsWtdReturning: [4, 0, 6] },
  months: {
    from: '2026-10',
    size: [10, 8, 6],
    cohorts: [
      { cohort: '2026-10', active: [10, 5, 3] },
      { cohort: '2026-11', active: [null, 8, 4] },
      { cohort: '2026-12', active: [null, null, 6] },
    ],
  },
}

test('the history draws one metric on two axes, switches in place and is read once', async ({
  page,
}) => {
  await page.clock.install()
  const asked = await serve(
    page,
    (route) => route.fulfill({ json: fixture }),
    'fixture-production',
    (route) => route.fulfill({ json: history }),
  )
  await readAll(page)
  const card = page.locator('[data-stats="history"]')
  // Votes first: the accumulated sum of 1 to 60, from the first day.
  await expect(card).toContainText('1,830')
  await expect(card).toContainText('Votes per working day')
  await expect(card).toContainText('Accumulated')
  await card.getByRole('button', { name: 'Rounds', exact: true }).click()
  await expect(card).toContainText('3,660')
  await expect(card).toContainText('Rounds per working day')
  await page.clock.fastForward(60_000)
  expect(asked.filter((path) => path === '/api/stats/history')).toHaveLength(1)
})

test('the retention switch is on by default, flips in place and shares the one history read', async ({
  page,
}) => {
  await page.clock.install()
  const asked = await serve(
    page,
    (route) => route.fulfill({ json: fixture }),
    'fixture-production',
    (route) => route.fulfill({ json: history }),
  )
  await readAll(page)
  const card = page.locator('[data-stats="retention"]')
  await expect(card).toContainText('Returning users and rooms')
  const reduce = card.getByRole('switch', { name: 'Reduce after 30 days of inactivity' })
  await expect(reduce).toBeChecked()
  await reduce.click()
  await expect(reduce).not.toBeChecked()
  await expect(card.locator('svg').first()).toBeVisible()
  await page.clock.fastForward(60_000)
  expect(asked.filter((path) => path === '/api/stats/history')).toHaveLength(1)
})

test('the cohort grid is drawn from the one history read', async ({ page }) => {
  await page.clock.install()
  const asked = await serve(
    page,
    (route) => route.fulfill({ json: fixture }),
    'fixture-production',
    (route) => route.fulfill({ json: history }),
  )
  await readAll(page)
  const card = page.locator('[data-stats="cohorts"]')
  await expect(card).toContainText('Users still voting')
  const grid = card.getByRole('img', { name: /Users still voting/ })
  await expect(grid).toBeVisible()
  expect(asked.filter((path) => path === '/api/stats/history')).toHaveLength(1)
})

/** How far from grey the most colourful drawn fill of a card is, 0 to 255, and how many fills were read. */
async function colourOf(page: Page, island: string): Promise<{ marks: number; chroma: number }> {
  return page.locator(`[data-stats="${island}"] svg`).evaluateAll((drawings) => {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    let marks = 0
    let chroma = 0
    for (const node of drawings.flatMap((drawing) => [...drawing.querySelectorAll('rect, path')])) {
      const fill = getComputedStyle(node).fill
      if (canvas === null || fill === 'none' || fill.startsWith('url(')) continue
      // A canvas reads every colour notation the browser computes, `color(srgb …)` of a mix included.
      canvas.clearRect(0, 0, 1, 1)
      canvas.fillStyle = fill
      canvas.fillRect(0, 0, 1, 1)
      const [red = 0, green = 0, blue = 0, alpha = 0] = canvas.getImageData(0, 0, 1, 1).data
      if (alpha < 8) continue
      marks += 1
      chroma = Math.max(chroma, Math.max(red, green, blue) - Math.min(red, green, blue))
    }
    return { marks, chroma }
  })
}

test('a chart that separates nothing draws in neutral ink, one that separates keeps its colours', async ({
  page,
}) => {
  await serve(
    page,
    (route) => route.fulfill({ json: fixture }),
    'fixture-production',
    (route) => route.fulfill({ json: history }),
  )
  await readAll(page)
  for (const island of ['cards', 'when', 'cohorts']) {
    await expect.poll(async () => (await colourOf(page, island)).marks, island).toBeGreaterThan(5)
    // The muted ink of the token sheet is a warm or cool grey; the chart colours are far past this.
    expect((await colourOf(page, island)).chroma, island).toBeLessThan(30)
  }
  await expect.poll(async () => (await colourOf(page, 'history')).chroma).toBeGreaterThan(50)
})
