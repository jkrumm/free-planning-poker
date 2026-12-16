/**
 * The documentation search in a browser: the script loads on the search page only, reads Pagefind's index of this build
 * and lists what matches. The beta build, which holds the real pages.
 */
import { expect, test } from '@playwright/test'
import { origin, serve } from './serve.ts'

const none = async () => {}
const isSearch = (path: string) => path.startsWith('/pagefind/')

test('a documentation page asks for nothing of the search until its form is sent', async ({
  page,
}) => {
  const asked = await serve(page, none, 'beta')
  await page.goto(`${origin}/docs/getting-started`)
  expect(asked.filter(isSearch)).toEqual([])

  await page.getByRole('searchbox').fill('spectator')
  await page.getByRole('searchbox').press('Enter')

  await expect(page).toHaveURL(`${origin}/docs/search?q=spectator`)
  await expect(page.locator('[data-search-results] a[href="/docs/table"]')).toBeVisible()
})

test('the results follow what is typed, and say when nothing matches', async ({ page }) => {
  await serve(page, none, 'beta')
  await page.goto(`${origin}/docs/search`)

  await page.getByRole('searchbox').fill('password')
  await expect(page.locator('[data-search-results] a[href="/docs/invite-and-lock"]')).toBeVisible()

  // A word the guides and posts use far more than the documentation: this page lists documentation only.
  await page.getByRole('searchbox').fill('estimate')
  const links = page.locator('[data-search-results] a')
  await expect(links.first()).toHaveAttribute('href', /^\/docs\//)
  await expect(page.locator('[data-search-results] a:not([href^="/docs/"])')).toHaveCount(0)

  // Pagefind falls back to shorter beginnings of a word, so a script no page is written in.
  await page.getByRole('searchbox').fill('жжжж')
  await expect(page.locator('[data-search-status]')).toHaveText('No page matches.')
  await expect(page.locator('[data-search-results] li')).toHaveCount(0)
})
