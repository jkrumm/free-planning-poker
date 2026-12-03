import { describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import figures from '../src/data/figures.json'
import { allOutputs, listFiles, metaOf, outputRoot, readText, visibleText } from './output.ts'
import { jsonLdBlocks, schemaProblems } from './schema.ts'

// /data is a draft until the owner removes the flag: beta builds it, production holds nothing of it.
const production = allOutputs.filter((output) => output.endsWith('production'))
const beta = allOutputs.filter((output) => output.endsWith('beta'))
const repository = join(import.meta.dir, '..', '..', '..')

describe.each(production)('the yearly figures in %s', (output) => {
  test('no file, no link and no sitemap entry of /data', async () => {
    const root = outputRoot(output)
    const files = await listFiles(root)
    expect(files.filter((file) => /(^|\/)data(\.|\/)/.test(file))).toEqual([])
    const naming = []
    for (const file of files.filter((name) => /\.(html|xml|txt|json|md)$/.test(name))) {
      const text = await readText(root, file)
      if (/(href="|\.com)\/data(\.json)?(?![\w/-])/.test(text)) naming.push(file)
    }
    expect(naming).toEqual([])
  })
})

describe.each(beta)('the yearly figures in %s', (output) => {
  const page = () => readText(outputRoot(output), 'data.html')

  test('is built as a draft and linked from the statistics page', async () => {
    const root = outputRoot(output)
    expect(metaOf(await page(), 'robots')).toBe('noindex, nofollow')
    expect(await readText(root, 'analytics.html')).toContain('href="/data"')
  })

  test('carries valid Dataset and Article data, and serves the file it names', async () => {
    const html = await page()
    expect(schemaProblems(html)).toEqual([])
    const blocks = jsonLdBlocks(html)
    expect(blocks.map((block) => block['@type'])).toContain('Article')
    const dataset = blocks.find((block) => block['@type'] === 'Dataset')
    expect(dataset?.distribution).toEqual([
      {
        '@type': 'DataDownload',
        encodingFormat: 'application/json',
        contentUrl: 'https://free-planning-poker.com/data.json',
      },
    ])
    expect(JSON.parse(await readText(outputRoot(output), 'data.json'))).toEqual(figures)
  })

  test('every figure on the page names a query file that exists', async () => {
    const html = await page()
    const linked = [...html.matchAll(/href="[^"]*\/blob\/master\/([^"]+\.sql)"/g)].map(
      (match) => match[1] ?? '',
    )
    expect(linked.toSorted()).toEqual(figures.figures.map((figure) => figure.query).toSorted())
    expect(linked.filter((query) => !existsSync(join(repository, query)))).toEqual([])
  })

  test('the period, the headline figures and the method are text in the HTML', async () => {
    const text = visibleText(await page())
    expect(text).toContain('Method')
    expect(text).toMatch(/In \d+% of the rounds with at least two votes/)
    expect(text).toContain('Figures computed on')
  })
})
