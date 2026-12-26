import { describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import figures from '../src/data/figures.json'
import { allOutputs, metaOf, outputRoot, readText, visibleText } from './output.ts'
import { jsonLdBlocks } from './schema.ts'

// /data is published: every build holds it. It opens with its findings and prints no table by hour or weekday.
const repository = join(import.meta.dir, '..', '..', '..')

describe.each(allOutputs)('the yearly figures in %s', (output) => {
  const page = () => readText(outputRoot(output), 'data.html')

  test('is built, indexable and linked from the statistics page', async () => {
    const root = outputRoot(output)
    expect(metaOf(await page(), 'robots')).toBe('index, follow')
    expect(await readText(root, 'analytics.html')).toContain('href="/data"')
  })

  test('opens with its findings, the method after them, and no table by hour or weekday', async () => {
    const html = await page()
    // By the sections' ids: the title and the description say the first heading's words before the body does.
    const findings = html.indexOf('id="agreement"')
    expect(findings).toBeGreaterThan(-1)
    expect(findings).toBeLessThan(html.indexOf('id="method"'))
    const text = visibleText(html)
    expect(text).not.toContain('Rounds by weekday')
    expect(text).not.toContain('Rounds by hour')
  })

  test('carries Dataset and Article data, and serves the file it names', async () => {
    const html = await page()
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
    expect(linked.toSorted()).toEqual(
      figures.figures
        .filter((figure) => !['hours', 'weekdays'].includes(figure.id))
        .map((figure) => figure.query)
        .toSorted(),
    )
    expect(linked.filter((query) => !existsSync(join(repository, query)))).toEqual([])
  })

  test('the period, the headline figures and the method are text in the HTML', async () => {
    const text = visibleText(await page())
    expect(text).toContain('Method')
    expect(text).toMatch(/In \d+% of the rounds with at least two votes/)
    expect(text).toContain('Figures computed on')
  })
})
