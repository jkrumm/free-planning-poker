/**
 * The header's language menu (row la-publish), over make site's build with every language published: a panel on a wide
 * screen, part of the menu on a phone. The bar holds it beside everything else at every width it shows it.
 */
import { expect, test, type Page, type Route } from '@playwright/test'
import { origin, serve } from './serve.ts'

const away = (route: Route) => route.fulfill({ status: 503, body: '' })
const header = (page: Page) => page.locator('[data-slot="site-header"]')

test('the header switches the guide to German at 1440', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await serve(page, away, 'published')
  await page.goto(`${origin}/guide`)
  await header(page).getByRole('button', { name: 'EN', exact: true }).click()
  await header(page).getByRole('link', { name: 'Deutsch' }).click()
  await expect(page).toHaveURL(`${origin}/de/guide`)
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
  // And back: the build must not point the menu of a translated page at itself.
  await header(page).getByRole('button', { name: 'DE', exact: true }).click()
  await header(page).getByRole('link', { name: 'English' }).click()
  await expect(page).toHaveURL(`${origin}/guide`)
})

test('the menu switches the guide to German at 390', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await serve(page, away, 'published')
  await page.goto(`${origin}/guide`)
  await header(page).getByRole('button', { name: 'Menu' }).click()
  // The list is open already: one tap on the name.
  await header(page).getByRole('link', { name: 'Deutsch' }).click()
  await expect(page).toHaveURL(`${origin}/de/guide`)
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
})

// The bar is inline from 64 rem on a page with the menu: no language's words may wrap there or push out of it.
const widths = ['', '/de', '/es', '/fr', '/zh', '/pt-br'].flatMap((prefix) =>
  [1024, 1100, 1200].map((width) => [`${prefix}/guide`, width] as const),
)
for (const [path, width] of widths) {
  test(`the header of ${path} holds its items at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await serve(page, away, 'published')
    await page.goto(`${origin}${path}`)
    await page.waitForLoadState('networkidle')
    const spill = await header(page).evaluate((bar) => {
      const shown = [...bar.querySelectorAll('a, button')].filter(
        (item) => item.getClientRects().length > 0 && item.closest('[popover], .sr-only') === null,
      )
      const boxes = shown.map((item) => ({ item, box: item.getBoundingClientRect() }))
      return boxes.flatMap(({ item, box }, at) => [
        // A second line of text, or past the edge.
        ...(box.right > window.innerWidth + 1 || box.top < 0 || box.height > 40
          ? [item.textContent]
          : []),
        ...boxes
          .slice(at + 1)
          .filter(
            (other) =>
              !item.contains(other.item) &&
              !other.item.contains(item) &&
              box.left < other.box.right - 1 &&
              other.box.left < box.right - 1 &&
              box.top < other.box.bottom - 1 &&
              other.box.top < box.bottom - 1,
          )
          .map((other) => `${item.textContent} over ${other.item.textContent}`),
      ])
    })
    expect(spill).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
  })
}
