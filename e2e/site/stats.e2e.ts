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
const islands = ['figures', 'weeks', 'cards', 'when']
const chunk = (name: string) => (path: string) =>
  path.startsWith(`/_astro/${name}.`) && path.endsWith('.js')
const scripts = (paths: string[]) =>
  paths.filter((path) => path.startsWith('/_astro/') && path.endsWith('.js'))

const away = (route: Route) => route.fulfill({ status: 503, body: '{"error":"unavailable"}' })

/** Brings every island into view and waits until each is hydrated and its request is answered. */
async function readAll(page: Page): Promise<void> {
  const answered = page.waitForResponse(`${origin}/api/stats`)
  for (const name of islands) {
    await page.locator(`[data-stats="${name}"]`).scrollIntoViewIfNeeded()
    await expect(page.locator(`astro-island:has([data-stats="${name}"])[ssr]`)).toHaveCount(0)
  }
  await (await answered).finished()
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
  // A fold above every island: the heading and the opening text only.
  await page.setViewportSize({ width: 1280, height: 200 })
  const asked = await serve(page, away)
  await page.goto(`${origin}/analytics`, { waitUntil: 'networkidle' })
  expect(scripts(asked)).toEqual([])
  expect(asked).not.toContain('/api/stats')

  await page.locator('[data-stats="figures"]').scrollIntoViewIfNeeded()
  await expect.poll(() => asked.some(chunk('figures'))).toBe(true)
  await page.waitForLoadState('networkidle')
  // Each island by the file its element names: the build cuts other chunks of the same name (basalt-ui's card words).
  for (const name of ['weeks', 'cards', 'when']) {
    const island = page.locator(`astro-island:has([data-stats="${name}"])`)
    const file = await island.getAttribute('component-url')
    expect(file, name).toContain(`/_astro/${name}.`)
    expect(asked, name).not.toContain(file)
  }
  expect(asked.filter(chunk('bars')), 'bars').toEqual([])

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
    await page.goto(`${origin}/analytics`)
    const requested = page.waitForEvent('request', (request) =>
      request.url().endsWith('/api/stats'),
    )
    for (const island of islands) {
      await page.locator(`[data-stats="${island}"]`).scrollIntoViewIfNeeded()
      await expect(page.locator(`astro-island:has([data-stats="${island}"])[ssr]`)).toHaveCount(0)
    }
    await requested
    await page.waitForLoadState('networkidle')

    for (const island of islands)
      await expect(page.locator(`[data-stats="${island}"]`)).toContainText(snapshotDate)
    await expect(page.locator('[data-stats="figures"]')).toContainText('48,213')
    expect((await numbersShown(page)).filter((number) => !allowed.has(number))).toEqual([])
    // A hydration mismatch would mean the island redrew something the build did not write.
    expect(errors).toEqual([])
  })
}

test('the islands show the live figures and their time, asked once', async ({ page }) => {
  const live: Answer = {
    ...fixture,
    computedAt: '2026-12-02T17:40:00.000Z',
    totals: { ...fixture.totals, rounds: 50_001 },
    tablesOpen: 31,
  }
  const asked = await serve(page, (route) => route.fulfill({ json: live }))
  await page.goto(`${origin}/analytics`)
  await readAll(page)
  for (const island of islands)
    await expect(page.locator(`[data-stats="${island}"]`)).toContainText(
      'Figures from Dec 2, 2026, 17:40 UTC',
    )
  const figures = page.locator('[data-stats="figures"]')
  await expect(figures).toContainText('50,001')
  await expect(figures).toContainText('31')
  await expect(figures).not.toContainText('48,213')
  expect(asked.filter((path) => path === '/api/stats')).toHaveLength(1)
})
