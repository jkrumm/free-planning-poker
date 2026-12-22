/**
 * The guide's chapters in a browser, over make site's fixture-production build: what its text cannot prove. The game loads its
 * code on a reader's reach and plays the story's votes, the switch of chapter 3 moves the cards with no script, the sheet is
 * copied as one text, a former heading's link lands in its chapter, and a phone needs no sideways scroll. That every
 * chapter, figure and anchor is in the HTML is apps/site/test/guide.site.test.ts.
 */
import { expect, test, type Page, type Route } from '@playwright/test'
import { origin, serve } from './serve.ts'
import { recordUmami } from './umami.ts'

const away = (route: Route) => route.fulfill({ status: 503, body: '' })
const loaded = (asked: readonly string[], name: string) =>
  asked.some((path) => path.startsWith(`/_astro/${name}.`) && path.endsWith('.js'))
const game = (page: Page) => page.locator('article [data-game]')
const card = (page: Page, label: string) =>
  page.locator(`article [data-size="wide"] [data-testid="card"][data-card="${label}"]`)

test.use({ viewport: { width: 1440, height: 900 } })

test('the game loads on a reach, and the team votes 3, 5 and 13 whatever the reader picks', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install()
  const calls = await recordUmami(page)
  const asked = await serve(page, away)
  await page.goto(`${origin}/guide`)
  await page.waitForLoadState('networkidle')
  expect(loaded(asked, 'game'), 'before a touch').toBe(false)
  await game(page).hover()
  await expect(page.locator('article astro-island[ssr]')).toHaveCount(0)
  expect(loaded(asked, 'game')).toBe(true)
  await card(page, '8').click()
  await page.clock.runFor(6_000)
  await expect(game(page)).toHaveAttribute('data-step', 'outcome')
  expect(calls).toEqual([['demo_round_done', {}]])
  const result = game(page).locator('table:visible')
  for (const vote of [/3.*Friederike/, /5.*Mara/, /8.*You/, /13.*Pål/])
    await expect(result.getByRole('row').filter({ hasText: vote })).toHaveCount(1)
})

test('the round is one table beside the steps, and with reduced motion a row of named cards beside each', async ({
  page,
}) => {
  await serve(page, away)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(`${origin}/guide`)
  const step = page.locator('[data-step="3"]')
  const table = step.locator('[data-size="story"]')
  const named = step.getByText('Friederike', { exact: true }).last()
  await page.getByRole('heading', { name: 'All cards turn together' }).scrollIntoViewIfNeeded()
  expect(await table.evaluate((element) => element.getClientRects().length)).toBe(1)
  expect(await named.evaluate((element) => element.getClientRects().length)).toBe(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(table).toBeHidden()
  await expect(named).toBeVisible()
  expect((await step.boundingBox())!.height).toBeLessThanOrEqual(260)
})

test('a link to a heading of the earlier guide lands in the chapter that took its subject', async ({
  page,
}) => {
  await serve(page, away)
  await page.goto(`${origin}/guide#a-planning-poker-round-step-by-step`)
  await expect(page.getByRole('heading', { name: 'How a round runs' })).toBeInViewport()
})

/** Takes what the page writes to the clipboard, which a headless shell has none of. */
const stubClipboard = (page: Page) =>
  page.addInitScript(() => {
    const host = window as unknown as { copied: string }
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (text: string) => {
          host.copied = text
          return Promise.resolve()
        },
      },
    })
  })
const copiedLines = async (page: Page) =>
  (await page.evaluate(() => (window as unknown as { copied: string }).copied))
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')

test('the sheet is copied as one text, a line per item', async ({ page }) => {
  await stubClipboard(page)
  await serve(page, away)
  await page.goto(`${origin}/guide`)
  await page.getByRole('button', { name: 'Copy the sheet' }).click()
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible()
  const lines = await copiedLines(page)
  expect(lines[0]).toBe('Planning poker, first session')
  expect(lines.filter((line) => line.startsWith('☐'))).toHaveLength(13)
  expect(lines).toHaveLength(17)
})

// The translations are drafts, so only the beta build holds them.
for (const [locale, button, copied, title] of [
  ['de', 'Zettel kopieren', 'Kopiert', 'Planning Poker, erste Sitzung'],
  ['es', 'Copiar la hoja', 'Copiada', 'Planning poker, primera sesión'],
  ['fr', 'Copier la fiche', 'Copiée', 'Planning poker, première séance'],
  ['pt-br', 'Copiar a folha', 'Copiada', 'Planning poker, primeira sessão'],
  ['zh', '复制清单', '已复制', '计划扑克，第一场'],
] as const)
  test(`the sheet of /${locale}/guide is copied in its language`, async ({ page }) => {
    await serve(page, away, 'beta')
    await stubClipboard(page)
    await page.goto(`${origin}/${locale}/guide`)
    await page.getByRole('button', { name: button, exact: true }).click()
    await expect(page.getByRole('button', { name: copied, exact: true })).toBeVisible()
    const lines = await copiedLines(page)
    expect(lines[0]).toBe(title)
    expect(lines.filter((line) => line.startsWith('☐'))).toHaveLength(13)
    expect(lines).toHaveLength(17)
  })

// Longer words and Chinese lines break inside their boxes: nothing sticks out, and no box cuts its text off.
for (const locale of ['de', 'es', 'fr', 'pt-br', 'zh'])
  for (const width of [390, 1440])
    test(`/${locale}/guide holds its words in a window of ${width} px`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await serve(page, away, 'beta')
      await page.goto(`${origin}/${locale}/guide`)
      await page.waitForLoadState('networkidle')
      for (const fold of await page.locator('article details > summary').all()) await fold.click()
      const found = await page.evaluate(() => {
        const cut = [...document.querySelectorAll<HTMLElement>('article *')]
          .filter((element) => {
            const style = getComputedStyle(element)
            // A box of one pixel holds what only a screen reader reads.
            if (element.clientWidth <= 1 || element.closest('[data-size]') !== null) return false
            return (
              style.overflowX !== 'visible' &&
              style.overflowX !== 'auto' &&
              element.scrollWidth > element.clientWidth + 1
            )
          })
          .map((element) => `${element.tagName} ${(element.textContent ?? '').slice(0, 60)}`)
        return { wide: document.documentElement.scrollWidth, cut }
      })
      expect(found).toEqual({ wide: width, cut: [] })
      await page.screenshot({ path: info.outputPath(`${locale}-${width}.png`), fullPage: true })
    })

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the switch gathers the cards, and the background opens', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await serve(page, away)
    await page.goto(`${origin}/guide`)
    await expect(page.getByText('From 3 to 13.')).toBeVisible()
    // The label is what a pointer reaches; the radio button itself is out of sight.
    await page.getByText('Mara said 5', { exact: true }).click()
    await expect(page.getByRole('radio', { name: 'Mara said 5' })).toBeChecked()
    await expect(page.getByText('From 5 to 8.')).toBeVisible()
    await expect(page.getByText('From 3 to 13.')).toBeHidden()
    const sources = page.getByRole('link', { name: 'The Scrum Guide (2020)' })
    await expect(sources).toBeHidden()
    await page.locator('#sources > summary').click()
    await expect(sources).toBeVisible()
  })
})

for (const width of [360, 390, 1024])
  test(`nothing stands wider than a window of ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await serve(page, away)
    await page.goto(`${origin}/guide`)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  })
