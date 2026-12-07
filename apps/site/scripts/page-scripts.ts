/**
 * The JavaScript a built page carries outside its islands, which is what the site's 12 kB budget counts
 * (docs/v9/evidence/budgets.md): every inline script that is not data, and every script file of the build the page
 * names, with what that file imports statically. An island's own markup and what it hydrates are not counted. Umami's
 * tracker is not part of the build (Umami serves it under /api/u), so it is not counted either; the inline hook is.
 * Read by apps/site/.size-limit.js; `make size-site` is the gate.
 */
import { posix } from 'node:path'

/** kB are thousands, as size-limit prints them. */
export const SCRIPT_LIMIT = '12 kB'

/** The page without what its islands render and hydrate. */
export function outsideIslands(html: string): string {
  return html.replace(/<astro-island\b[\s\S]*?<\/astro-island>/gi, '')
}

/** A built file by its path in the output, or undefined when the build holds none there. */
export type ReadBuilt = (path: string) => string | undefined

/** The paths a module imports statically; a dynamic `import()` loads later and is not followed. */
function staticImports(source: string): string[] {
  return [...source.matchAll(/(?:\bimport|\bfrom)\s*["'](\.{1,2}\/[^"']+|\/[^"']+)["']/g)].map(
    (match) => match[1] as string,
  )
}

/** The executable JavaScript of one page outside islands, as one text. */
export function pageScripts(html: string, read: ReadBuilt): string {
  const parts: string[] = []
  const seen = new Set<string>()
  const follow = (path: string): void => {
    if (seen.has(path)) return
    seen.add(path)
    const source = read(path)
    if (source === undefined) return
    parts.push(source)
    for (const next of staticImports(source))
      follow(next.startsWith('/') ? next : posix.join(posix.dirname(path), next))
  }
  for (const tag of outsideIslands(html).matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = tag[1] ?? ''
    const type = /\btype=["']?([^"'\s>]*)/i.exec(attrs)?.[1]?.toLowerCase()
    if (type === 'application/ld+json' || type === 'application/json') continue
    const src = /\ssrc=["']?([^"'\s>]+)/i.exec(attrs)?.[1]
    if (src === undefined) parts.push(tag[2] ?? '')
    else if (src.startsWith('/')) follow(src)
  }
  return parts.join('\n')
}
