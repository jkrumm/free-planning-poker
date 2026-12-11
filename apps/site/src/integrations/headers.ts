import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'
import { headersFile, speculationFile, speculationRules } from '../lib/headers.ts'
import type { Target } from '../lib/target.ts'

/**
 * Writes the build's `_headers` at the root of the output, where Workers static assets read it, and on the beta build the
 * speculation rules file its `Speculation-Rules` header names. A file in `public`
 * would be the same for both targets; the beta one sets noindex on every path, production on the Markdown twins and llms.txt only.
 */
export function edgeHeaders(target: Target): AstroIntegration {
  return {
    name: 'fpp-edge-headers',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const out = fileURLToPath(dir)
        await writeFile(join(out, '_headers'), headersFile(target))
        // The beta host prefetches; production gets the rules when the cutover rows send it the header.
        if (target === 'beta') await writeFile(join(out, speculationFile), speculationRules())
      },
    },
  }
}
