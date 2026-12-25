/** What the build changes in the shell (vite.config.ts). */
import type { HtmlTagDescriptor } from 'vite'
import { BUILD_META } from '../src/boot.ts'

/** The shell's tag that names the commit it was built from, none for a build without one. */
export const buildTags = (build: string | undefined): HtmlTagDescriptor[] =>
  build === undefined || build === ''
    ? []
    : [{ tag: 'meta', attrs: { name: BUILD_META, content: build }, injectTo: 'head' }]

/**
 * Vite writes the stylesheet into the head, where nothing is painted until it has come. At the end of the body it holds
 * back nothing that stands before it, so the frame drawn in index.html shows at once; the app's module script still runs
 * only once the sheet is in, as a browser runs none before the sheets it has seen.
 */
export function unblockStyles(html: string): string {
  const sheets = [...html.matchAll(/[ \t]*<link rel="stylesheet"[^>]*>\n?/g)].map(([tag]) => tag)
  const without = sheets.reduce((page, tag) => page.replace(tag, () => ''), html)
  return without.replace('</body>', () => `${sheets.join('')}</body>`)
}
