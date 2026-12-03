import { gzipSync } from 'bun'

/** docs/v9/ENGINEERING.md, Budgets: the JavaScript of a site page outside islands is at most 12 kB gzip. */
export const scriptBudgetBytes = 12 * 1024

/** The page without what its islands render and hydrate. */
export function outsideIslands(html: string): string {
  return html.replace(/<astro-island\b[\s\S]*?<\/astro-island>/gi, '')
}

/**
 * The gzip size of the executable scripts one page carries outside islands: every inline script that is not data, summed.
 * An island's own markup (`<astro-island>`) is cut first, so what it hydrates is not counted here. A script with a `src`
 * is a file of its own (`scripts.site.test.ts` allows none but Umami's, which is another request on our own origin).
 */
export function pageScriptBytes(html: string): number {
  const outside = outsideIslands(html)
  let text = ''
  for (const tag of outside.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = tag[1] ?? ''
    const type = /\btype=["']?([^"'\s>]*)/i.exec(attrs)?.[1]?.toLowerCase()
    if (type === 'application/ld+json' || type === 'application/json') continue
    if (/\ssrc=/i.test(attrs)) continue
    text += tag[2] ?? ''
  }
  return text === '' ? 0 : gzipSync(text).length
}
