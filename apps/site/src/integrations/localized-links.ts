import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'
import { localizeLinks } from '../lib/localized-links.ts'
import { localeOfPath } from '../lib/translations.ts'

/**
 * Sets the links of every translated page of the output (lib/localized-links.ts), after all pages are written, so it
 * knows which exist in this build. Before basaltSearch, which indexes the HTML.
 */
export function localizedLinks(): AstroIntegration {
  return {
    name: 'fpp-localized-links',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const root = fileURLToPath(dir)
        const files = new Set(
          readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((file) =>
            file.endsWith('.html'),
          ),
        )
        const read = (file: string) =>
          files.has(file) ? readFileSync(join(root, file), 'utf8') : undefined
        for (const file of files) {
          const locale = localeOfPath(`/${file.slice(0, -'.html'.length)}`)
          if (locale === 'en') continue
          const html = readFileSync(join(root, file), 'utf8')
          const linked = localizeLinks(html, locale, read)
          if (linked !== html) writeFileSync(join(root, file), linked)
        }
      },
    },
  }
}
