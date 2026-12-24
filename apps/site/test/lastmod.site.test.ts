import { describe, expect, test } from 'bun:test'
import { undated } from '../src/lib/page-dates.ts'
import { allOutputs, outputRoot, readText } from './output.ts'
import { sitemapUrls } from './seo.ts'

describe.each(allOutputs)('the lastmod of the sitemap, build %s', (output) => {
  test('every address has one, or is on the short list with its reason', async () => {
    const urls = sitemapUrls(await readText(outputRoot(output), 'sitemap-0.xml'))
    expect(urls.length).toBeGreaterThan(0)
    const missing = urls
      .filter((url) => url.lastmod === undefined)
      .map((url) => new URL(url.loc).pathname)
      .filter((path) => !undated(path))
    expect(missing).toEqual([])
  })
})
