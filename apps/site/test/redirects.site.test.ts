import { describe, expect, test } from 'bun:test'
import { listFiles, outputRoot, readText, realOutputs } from './output.ts'

// The redirects of a _redirects file: each line's from, to and status, comments and blank lines left out.
function redirectsOf(text: string): string[][] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'))
    .map((line) => line.split(/\s+/))
}

describe.each(realOutputs)('redirects, build %s', (output) => {
  test('/sitemap.xml is a 301 to the sitemap index, and the index is built', async () => {
    const root = outputRoot(output)
    expect(redirectsOf(await readText(root, '_redirects'))).toContainEqual([
      '/sitemap.xml',
      '/sitemap-index.xml',
      '301',
    ])
    const files = await listFiles(root)
    expect(files).toContain('sitemap-index.xml')
    expect(files).not.toContain('sitemap.xml')
  })
})
