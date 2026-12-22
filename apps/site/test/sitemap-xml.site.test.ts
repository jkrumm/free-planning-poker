import { describe, expect, test } from 'bun:test'
import { listFiles, outputRoot, readText, realOutputs } from './output.ts'

describe.each(realOutputs)('sitemap.xml, build %s', (output) => {
  test('is a copy of the sitemap index, which is built, and no redirect stands in for it', async () => {
    const root = outputRoot(output)
    const files = await listFiles(root)
    expect(files).toContain('sitemap-index.xml')
    expect(await readText(root, '_redirects')).not.toContain('sitemap')
    expect(await readText(root, 'sitemap.xml')).toBe(await readText(root, 'sitemap-index.xml'))
  })
})
