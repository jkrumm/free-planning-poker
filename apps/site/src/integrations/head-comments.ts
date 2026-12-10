import { glob, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'

/**
 * Takes the HTML comments out of every built page's head: they count against the page's 12 kB budget and no reader sees
 * them (basalt-ui's BasaltFonts ships one). The head only: in the body, Astro marks an island's slots with comments.
 */
export function headComments(): AstroIntegration {
  return {
    name: 'fpp-head-comments',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const site = fileURLToPath(dir)
        for await (const file of glob('**/*.html', { cwd: site })) {
          const path = join(site, file)
          const html = await readFile(path, 'utf8')
          await writeFile(
            path,
            html.replace(/<head>[\s\S]*?<\/head>/, (head) =>
              head.replaceAll(/<!--[\s\S]*?-->/g, ''),
            ),
          )
        }
      },
    },
  }
}
