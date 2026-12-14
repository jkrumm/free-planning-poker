/**
 * An article page in a browser, over make site's fixture-production build: a click that leaves it for the app counts one
 * `article_cta` with the kind of page, and any other click counts nothing.
 */
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { origin, serve } from './serve.ts'
import { recordUmami } from './umami.ts'

async function open(page: Page, path: string): Promise<unknown[][]> {
  const calls = await recordUmami(page)
  await serve(page, (route) => route.fulfill({ status: 503, body: '' }))
  await page.goto(`${origin}${path}`)
  await page.waitForLoadState('networkidle')
  return calls
}

test('the header action of an article counts one article_cta with the kind of page', async ({
  page,
}) => {
  const calls = await open(page, '/guide')
  await page.locator('header').getByRole('link', { name: 'Start planning' }).click()
  await expect(page).toHaveURL(`${origin}/room/new`)
  expect(calls).toEqual([['article_cta', { page_type: 'guide' }]])
})

test('a link out of an article that stays on the site counts nothing', async ({ page }) => {
  const calls = await open(page, '/guide')
  await page.locator('header').getByRole('link', { name: 'Analytics' }).click()
  await expect(page).toHaveURL(`${origin}/analytics`)
  expect(calls).toEqual([])
})

// The pages of the real content (the beta build holds the drafts too) that lead into the room: the guide and every guide, term,
// comparison and post.
const beta = join(process.cwd(), 'apps/site/dist/beta')
const leading = (existsSync(beta) ? readdirSync(beta, { recursive: true, encoding: 'utf8' }) : [])
  .filter((file) => /^(?:guide|(?:guides|glossary|vs|blog)\/[^/]+)\.html$/.test(file))
  .map((file) => `/${file.replace(/\.html$/, '')}`)

test.describe('at 1440 by 900', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('the two pictures of a spread stand in one row and load once scrolled to', async ({
    page,
  }) => {
    await serve(page, (route) => route.fulfill({ status: 503, body: '' }), 'beta')
    await page.goto(`${origin}/guide`)
    const result = page.getByRole('img', { name: 'The Result card of a round.' })
    const agreement = page.getByRole('img', { name: 'Consensus: all 24 players played 8.' })
    const row = await result.evaluate((element) => {
      const parent = element.closest('[data-slot=site-picture]')!.parentElement!
      return {
        height: parent.getBoundingClientRect().height,
        pictures: parent.querySelectorAll('[data-slot=site-picture]').length,
      }
    })
    expect(row.pictures, 'the figures share a parent of their own').toBe(2)
    expect(row.height).toBeLessThanOrEqual(480)
    const top = async (locator: Locator) => (await locator.boundingBox())!.y
    const text = await top(page.getByText('In Free Planning Poker the cards turn over'))
    const next = await top(page.getByRole('heading', { name: 'Remote planning poker' }))
    expect(next - text, 'the end of the spread section').toBeLessThanOrEqual(700)
    for (const image of [result, agreement]) {
      await image.scrollIntoViewIfNeeded()
      await expect(image).toHaveJSProperty('complete', true)
      await expect(image).not.toHaveJSProperty('naturalWidth', 0)
    }
  })

  for (const path of leading)
    test(`${path} shows a figure or a table within two screens and offers the room in its text`, async ({
      page,
    }) => {
      await serve(page, (route) => route.fulfill({ status: 503, body: '' }), 'beta')
      await page.goto(`${origin}${path}`)
      const article = page.locator('article')
      const shown = article.locator('[data-slot=site-picture], table').first()
      await expect(shown, 'a figure or a table').toBeAttached()
      const top = await shown.evaluate(
        (element) => element.getBoundingClientRect().top + window.scrollY,
      )
      expect(top, 'within the first two screens').toBeLessThan(2 * 900)
      const action = article.locator('[data-slot=article-action] a[href="/room/new"]').first()
      await expect(action, 'an action inside the text').toBeVisible()
    })
})
