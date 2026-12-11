/**
 * Landing challenger A at /lab/a (plan row land-fpp-a), over make site's beta build, the only one that holds it: the
 * hero's table waits with seven cards down and no card received, its code loads only when a visitor reaches it, and
 * the table's own Reveal turns the cards and brings the one message that carries them. That no production output holds
 * the page is apps/site/test/drafts.site.test.ts.
 */
import { expect, test, type Route } from '@playwright/test'
import { origin, serve } from './serve.ts'

const away = (route: Route) => route.fulfill({ status: 503, body: '' })
const loaded = (asked: readonly string[], name: string) =>
  asked.some((path) => path.startsWith(`/_astro/${name}.`) && path.endsWith('.js'))

test.use({ viewport: { width: 1280, height: 800 } })

test('a Reveal pressed at once turns the cards and brings the one message that carries them', async ({
  page,
}) => {
  const asked = await serve(page, away, 'beta')
  await page.goto(`${origin}/lab/a`)
  await page.waitForLoadState('networkidle')
  const hero = page.locator('[data-reveal]')
  await expect(hero).toHaveAttribute('data-state', 'voting')
  await expect(hero.locator('[data-count="0"]')).toBeVisible()
  await expect(hero.locator('[data-kind="vote"]')).toHaveCount(7)
  expect(loaded(asked, 'reveal')).toBe(false)

  // The first press wakes the island; the directive presses it again once the code has loaded.
  await hero.getByRole('button', { name: 'Reveal cards' }).click()
  await expect(hero).toHaveAttribute('data-state', 'revealed')
  expect(loaded(asked, 'reveal')).toBe(true)
  await expect(hero.locator('[data-count="7"]')).toBeVisible()
  await expect(hero.locator('[data-kind="reveal"]')).toContainText(
    '"card":{"label":"13","value":13}',
  )
})

test('with reduced motion, Play the round again goes back to the waiting table at once', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await serve(page, away, 'beta')
  await page.goto(`${origin}/lab/a`)
  const hero = page.locator('[data-reveal]')
  await hero.getByRole('button', { name: 'Reveal cards' }).click()
  await expect(hero).toHaveAttribute('data-state', 'revealed')
  await hero.getByRole('button', { name: 'Play the round again' }).click()
  await expect(hero).toHaveAttribute('data-state', 'voting')
  await expect(hero.locator('[data-count="0"]')).toBeVisible()
  await expect(hero.locator('[data-kind="reveal"]')).toHaveCount(0)
})
