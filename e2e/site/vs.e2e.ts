/**
 * The comparisons on a phone, over make site's beta build (it holds the drafts and the translations): each fact of a
 * page's table is a block that names both products, and /vs says one difference per rival.
 */
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page, type Route } from '@playwright/test'
import { origin, serve } from './serve.ts'

const away = (route: Route) => route.fulfill({ status: 503, body: '' })
const slugs = readdirSync(join(process.cwd(), 'apps/site/src/content/vs'))
  .filter((file) => file.endsWith('.md'))
  .map((file) => file.replace(/\.md$/, ''))

test.use({ viewport: { width: 390, height: 844 } })

const width = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth)

for (const slug of slugs) {
  test(`/vs/${slug}: each fact names both products and nothing scrolls sideways`, async ({
    page,
  }) => {
    await serve(page, away, 'beta')
    await page.goto(`${origin}/vs/${slug}`)
    const facts = page.locator('table tbody tr')
    expect(await facts.count()).toBeGreaterThan(0)
    const rival = ((await page.locator('table thead th').nth(1).textContent()) ?? '').trim()
    expect(rival).not.toBe('')
    for (const fact of await facts.all()) {
      await expect(fact.getByText(rival, { exact: true })).toBeVisible()
      const name = fact.getByText('Free Planning Poker', { exact: true })
      await expect(name).toBeVisible()
      const box = await name.boundingBox()
      expect(box && box.x >= 0 && box.x + box.width <= 390).toBeTruthy()
    }
    expect(await width(page)).toBeLessThanOrEqual(390)
    const region = page.locator('div:has(> table)')
    expect(await region.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  })
}

test('/vs names our product once and has a row per rival', async ({ page }) => {
  await serve(page, away, 'beta')
  await page.goto(`${origin}/vs`)
  const main = page.locator('main')
  expect((await main.innerText()).split('Free Planning Poker')).toHaveLength(2)
  await expect(main.getByRole('heading', { level: 2 })).toHaveCount(slugs.length)
  expect(await width(page)).toBeLessThanOrEqual(390)
})
