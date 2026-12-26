/**
 * The built site (apps/site/dist/fixture-production, from the fixture snapshot) served to a page without a server or a
 * port: every request is answered from disk, and `/api/stats` by the test.
 */
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import type { Page, Route } from '@playwright/test'

export const origin = 'http://site.test'
/** An `/api/stats` that does not answer, for a page whose test is not about the numbers. */
export const away = (route: Route) => route.fulfill({ status: 503, body: '' })
/** Whether the page asked for the script of the island `name`, in the paths `serve` returns. */
export const loaded = (asked: readonly string[], name: string) =>
  asked.some((path) => path.startsWith(`/_astro/${name}.`) && path.endsWith('.js'))
const output = (build: string) => join(process.cwd(), 'apps/site/dist', build)

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
}

async function file(route: Route, dist: string, path: string): Promise<void> {
  // `/` is index.html, as Workers static assets serve it.
  const name = path === '/' ? '/index.html' : extname(path) === '' ? `${path}.html` : path
  try {
    await route.fulfill({
      body: await readFile(join(dist, name)),
      contentType: types[extname(name)] ?? 'application/octet-stream',
    })
  } catch {
    await route.fulfill({ status: 404, body: 'not found' })
  }
}

/** Serves the site and answers `/api/stats` with `stats`, `/api/stats/history` with `history` and `/api/stats/traffic` with `traffic` (without one, an empty script: no answer); returns the paths the page asked for, in order. */
export async function serve(
  page: Page,
  stats: (route: Route) => Promise<void>,
  /** Which of `make site`'s outputs: beta is the one that holds the draft translations. */
  build: 'fixture-production' | 'beta' | 'production' = 'fixture-production',
  history?: (route: Route) => Promise<void>,
  traffic?: (route: Route) => Promise<void>,
): Promise<string[]> {
  const asked: string[] = []
  await page.route(`${origin}/**`, async (route) => {
    const path = new URL(route.request().url()).pathname
    asked.push(path)
    if (path === '/api/stats') return stats(route)
    if (path === '/api/stats/history' && history !== undefined) return history(route)
    if (path === '/api/stats/traffic' && traffic !== undefined) return traffic(route)
    // Umami's script and its collect endpoint are the API's; the fixture builds name them.
    if (path.startsWith('/api/')) return route.fulfill({ body: '', contentType: 'text/javascript' })
    return file(route, output(build), path)
  })
  return asked
}
