/**
 * The header's search in a browser: nothing of Pagefind is asked for until a reader reaches for the palette, its
 * shortcut opens it, and it finds a page of the index by a word of its text. The beta build, which holds the real pages.
 */
import { expect, test } from '@playwright/test'
import { origin, serve } from './serve.ts'

const none = async () => {}
const isSearch = (path: string) => path.startsWith('/pagefind/')

// The narrowest widths at which basalt-ui's header would hold its items inline: brand, five links, the way into a room,
// the search and the theme switch do not fit there.
for (const width of [800, 1024, 390])
  test(`the header with its search fits a ${width} px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await serve(page, none, 'beta')
    await page.goto(`${origin}/guide`)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  })

test.describe('a touch phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 360, height: 780 } })

  test("the menu's search button shows its whole word", async ({ page }) => {
    await serve(page, none, 'beta')
    await page.goto(`${origin}/guide`)
    await page.getByRole('button', { name: 'Menu' }).click()
    const button = page.locator('[data-slot=site-menu] [data-slot=site-search]')
    await expect(button).toBeVisible()
    expect(await button.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0)
  })
})

test('the header palette opens by its shortcut, finds a blog post by a word of it and opens it', async ({
  page,
}) => {
  const asked = await serve(page, none, 'beta')
  await page.goto(`${origin}/docs/getting-started`)
  await page.waitForLoadState('networkidle')
  // The shortcut belongs to the island, which hydrates when the page is idle.
  await expect(page.locator('header astro-island[ssr]')).toHaveCount(0)
  expect(asked.filter(isSearch)).toEqual([])

  await page.keyboard.press('ControlOrMeta+k')
  const palette = page.getByRole('dialog', { name: 'Search' })
  const field = palette.getByRole('combobox')
  await expect(field).toBeFocused()
  // A word only that post holds.
  await field.fill('unprepared')
  await palette.getByRole('button', { name: 'Blog' }).click()
  const hit = palette.getByRole('option')
  await expect(hit).toHaveCount(1)
  await expect(hit).toContainText('What to do when the team never agrees on an estimate')

  await field.press('Enter')
  // Pagefind names the built file; the edge answers it with a redirect to the clean address.
  await expect(page).toHaveURL(/\/blog\/team-never-agrees-on-an-estimate(\.html)?$/)
})
