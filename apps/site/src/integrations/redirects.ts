import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'
import { redirectsFile } from '../lib/redirects.ts'

/** Writes the build's `_redirects` at the root of the output, where Workers static assets read it. */
export function edgeRedirects(): AstroIntegration {
  return {
    name: 'fpp-edge-redirects',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        await writeFile(join(fileURLToPath(dir), '_redirects'), redirectsFile())
      },
    },
  }
}
