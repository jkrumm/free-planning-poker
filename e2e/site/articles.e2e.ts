/**
 * An article page in a browser, over make site's fixture-production build: a click that leaves it for the app counts one
 * `article_cta` with the kind of page, and any other click counts nothing.
 */
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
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

  test('the two pictures of a spread stand in one row and load once scrolled to, in a translated guide', async ({
    page,
  }) => {
    await serve(page, (route) => route.fulfill({ status: 503, body: '' }), 'beta')
    await page.goto(`${origin}/de/guide`)
    // The split comes first; the result card and the agreement share a parent of their own.
    const pictures = page.locator(
      ':has(> [data-slot=site-picture] + [data-slot=site-picture]) > [data-slot=site-picture]',
    )
    await expect(pictures).toHaveCount(2)
    const [result, agreement] = [pictures.nth(0), pictures.nth(1)]
    expect((await result.boundingBox())!.y).toBeCloseTo((await agreement.boundingBox())!.y, 0)
    for (const picture of [result, agreement]) {
      const image = picture.locator('img:visible')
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
