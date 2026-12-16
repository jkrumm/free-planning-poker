import { describe, expect, test } from 'bun:test'
import { allOutputs, landingFile, listFiles, outputRoot, readText } from './output.ts'

// The header's search (basalt-ui's SiteSearch, layouts/base.astro) is on every English page. The landing page, its
// translations and its challengers under /lab have none.
const isLanding = (file: string) => landingFile.test(file) || file.startsWith('lab/')

const headerOf = (html: string) => /<header[\s\S]*?<\/header>/.exec(html)?.[0] ?? ''

describe.each(allOutputs)('the header search, build %s', (output) => {
  const root = outputRoot(output)
  const pagesOf = async () => (await listFiles(root)).filter((file) => file.endsWith('.html'))

  test('is in the header of every page but the landing pages', async () => {
    const wrong: string[] = []
    const pages = await pagesOf()
    for (const page of pages) {
      const has = headerOf(await readText(root, page)).includes('data-slot="site-search"')
      if (has === isLanding(page)) wrong.push(page)
    }
    expect(pages.some((page) => isLanding(page))).toBe(true)
    expect(pages.some((page) => !isLanding(page))).toBe(true)
    expect(wrong).toEqual([])
  })

  test('the old search page is gone, and nothing names it', async () => {
    const files = await listFiles(root)
    expect(files).not.toContain('docs/search.html')
    const naming: string[] = []
    for (const file of files.filter((name) => /\.(?:html|xml|txt|md)$/.test(name)))
      if ((await readText(root, file)).includes('/docs/search')) naming.push(file)
    expect(naming).toEqual([])
  })
})
