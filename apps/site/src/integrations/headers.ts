import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'
import { headersFile } from '../lib/headers.ts'
import { redirectsFile } from '../lib/redirects.ts'
import type { Target } from '../lib/target.ts'

/**
 * Writes the build's `_headers` and `_redirects` at the root of the output, where Workers static assets read them. The beta one sets noindex on
 * every path, production on the Markdown twins and llms.txt only.
 */
export function edgeHeaders(target: Target): AstroIntegration {
  return {
    name: 'fpp-edge-headers',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const out = fileURLToPath(dir)
        await writeFile(join(out, '_headers'), headersFile(target))
        await writeFile(join(out, '_redirects'), redirectsFile())
      },
    },
  }
}
