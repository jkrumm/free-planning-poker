/**
 * The visitor's language goes along into the room (row la-visitor-language), in a browser set to English: the built
 * beta site and the built room app, served from disk on one origin. The room has no API here; its words are the proof.
 */
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { expect, test, type Page, type Route } from '@playwright/test'
import { origin, serve } from './serve.ts'

const away = (route: Route) => route.fulfill({ status: 503, body: '' })
const room = join(process.cwd(), 'apps/room/dist')

/** Beside the site, as the API serves it: every /room address is the shell, /_room/ the built files. */
async function serveBoth(page: Page): Promise<void> {
  await serve(page, away, 'beta')
  await page.route(`${origin}/{room,_room}{,/**}`, async (route) => {
    const path = new URL(route.request().url()).pathname
    const name = path.startsWith('/_room/') ? path.slice('/_room/'.length) : 'index.html'
    const type = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' }
    await route.fulfill({
      body: await readFile(join(room, name)),
      contentType: type[extname(name) as keyof typeof type] ?? 'application/octet-stream',
    })
  })
}

const start = async (page: Page): Promise<void> => {
  await page.goto(`${origin}/de`)
  await page.locator('main a[href="/room/new"]').first().click()
  await expect(page).toHaveURL(/\/room\//)
}

test('a click from /de opens a German room', async ({ page }) => {
  await serveBoth(page)
  await start(page)
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
})

test('a stored English choice keeps the room English', async ({ page }) => {
  await page.addInitScript(() =>
    window.localStorage.setItem('fpp:v9:prefs', '{"v":5,"language":"en"}'),
  )
  await serveBoth(page)
  await start(page)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

test('a room joined from the field on /de is German', async ({ page }) => {
  await serveBoth(page)
  await page.goto(`${origin}/de`)
  await page.locator('[data-join] summary').click()
  await page.locator('input[name="join"]').fill('771204')
  await page.locator('input[name="join"]').press('Enter')
  await expect(page).toHaveURL(`${origin}/room/771204`)
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
})

test('a middle click, which opens a new tab, carries the language too', async ({ page }) => {
  await serveBoth(page)
  await page.goto(`${origin}/de`)
  await page.locator('main a[href="/room/new"]').first().click({ button: 'middle' })
  await expect
    .poll(() => page.evaluate(() => window.localStorage.getItem('fpp:v9:prefs')))
    .toBe('{"v":5,"language":"de"}')
})
