import { rm } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'
import * as pagefind from 'pagefind'

/** Pagefind's ready-made interfaces, which it always writes. The search page has its own, so none of them ships. */
const unused = [
  'pagefind-ui.js',
  'pagefind-ui.css',
  'pagefind-modular-ui.js',
  'pagefind-modular-ui.css',
  'pagefind-component-ui.js',
  'pagefind-component-ui.css',
  'pagefind-highlight.js',
]

const failOn = (errors: string[]) => {
  if (errors.length > 0) throw new Error(`pagefind: ${errors.join('; ')}`)
}

/**
 * The static search of /docs: at the end of the build Pagefind indexes the built documentation pages (only what a page
 * marks with data-pagefind-body) into /pagefind, which the browser reads on /docs/search. No server takes part.
 */
export function searchIndex(): AstroIntegration {
  return {
    name: 'fpp-search-index',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const site = fileURLToPath(dir)
        const output = join(site, 'pagefind')
        const { index, errors } = await pagefind.createIndex({ forceLanguage: 'en' })
        failOn(errors)
        if (!index) throw new Error('pagefind: no index')
        try {
          failOn((await index.addDirectory({ path: site, glob: 'docs/*.html' })).errors)
          failOn((await index.writeFiles({ outputPath: output })).errors)
        } finally {
          await pagefind.close()
        }
        await Promise.all(unused.map((file) => rm(join(output, file), { force: true })))
      },
    },
  }
}
