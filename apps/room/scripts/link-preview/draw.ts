/**
 * Writes `public/link-preview.png`, the 1200 by 630 picture a chat shows under a pasted room link: the page beside this
 * file in the dark scheme; and `apps/site/src/lib/share-table.png`, the same table under the site's name, without its title, line or seat, which the site's build
 * writes the home page's promise on, once per language (apps/site/src/lib/social-image.ts). Run it from apps/room after the table's look changed: `bun scripts/link-preview/draw.ts`.
 */
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from '@playwright/test'
import tailwindcss from '@tailwindcss/vite'
import { basalt } from 'basalt-ui/vite'
import { build } from 'vite'

const room = join(import.meta.dirname, '../..')
const out = mkdtempSync(join(tmpdir(), 'fpp-link-preview-'))
await build({
  root: import.meta.dirname,
  configFile: false,
  plugins: [tailwindcss(), basalt()],
  publicDir: join(room, '../site/public'),
  logLevel: 'error',
  build: { outDir: out, emptyOutDir: true },
})
const server = Bun.serve({
  port: 0,
  fetch: (request) => {
    const { pathname } = new URL(request.url)
    return new Response(Bun.file(join(out, pathname === '/' ? 'index.html' : pathname)))
  },
})
const browser = await chromium.launch()
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  colorScheme: 'dark',
  reducedMotion: 'reduce',
})
await page.goto(`http://localhost:${server.port}/`)
await page.getByText('Take a seat').waitFor()
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: join(room, 'public/link-preview.png') })
await page.goto(`http://localhost:${server.port}/?table`)
await page.getByText('Free-Planning-Poker.com').waitFor()
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: join(room, '../site/src/lib/share-table.png') })
await browser.close()
await server.stop(true)
rmSync(out, { recursive: true })
