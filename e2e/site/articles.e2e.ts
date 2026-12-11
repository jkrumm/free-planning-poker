/**
 * An article page in a browser, over make site's fixture-production build: a click that leaves it for the app counts one
 * `article_cta` with the kind of page, and any other click counts nothing.
 */
import { expect, test, type Page } from '@playwright/test'
import { origin, serve } from './serve.ts'

async function open(page: Page, path: string): Promise<unknown[][]> {
  const calls: unknown[][] = []
  await page.exposeFunction('recordTrack', (event: string, data: unknown) =>
    calls.push([event, data]),
  )
  await page.addInitScript(() => {
    const host = window as unknown as {
      umami: unknown
      recordTrack: (event: string, data: unknown) => void
    }
    host.umami = { track: (event: string, data: unknown) => host.recordTrack(event, data) }
  })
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
  await page.locator('header').getByRole('link', { name: 'Statistics' }).click()
  await expect(page).toHaveURL(`${origin}/analytics`)
  expect(calls).toEqual([])
})
