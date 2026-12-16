import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import type { PageRoots } from '../src/lib/translations.ts'

/** Frontmatter and a body: an entry file as the content folders hold it. */
export const entryFile = (fields: Record<string, string>, body = 'Text.') =>
  `---\n${Object.entries(fields)
    .map(([key, value]) => `${key}: ${value}`)
    .join('\n')}\n---\n${body}\n`

/**
 * A site laid out in a temporary directory of its own (`content/`, `pillar/`, `src/`), from paths relative to it.
 * `remove` deletes it.
 */
export function tempSite(files: Record<string, string>): PageRoots & { remove: () => void } {
  const root = mkdtempSync(join(tmpdir(), 'fpp-site-'))
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
  return {
    content: join(root, 'content'),
    pillar: join(root, 'pillar'),
    src: join(root, 'src'),
    remove: () => rmSync(root, { recursive: true, force: true }),
  }
}
