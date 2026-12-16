import { describe, expect, test } from 'bun:test'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import {
  allOutputs,
  canonicalOf,
  landingFile,
  listFiles,
  metaOf,
  outputRoot,
  pngSize,
  readText,
} from './output.ts'
import { jsonLdBlocks, schemaProblems, typesOf } from './schema.ts'

const origin = 'https://free-planning-poker.com'
// A translated page sits under its language's folder and is of the same kind.
const entryPage = /^(?:(?:de|es|fr|zh|pt-br)\/)?(?:guides|glossary|vs|blog|docs)\/[^/]+\.html$/
const guideOrAnalytics = /^(?:(?:de|es|fr|zh|pt-br)\/)?(?:guide|analytics)\.html$/
const aboutPage = /^(?:(?:de|es|fr|zh|pt-br)\/)?about\.html$/

describe.each(allOutputs)('structured data of every page, build %s', (output) => {
  test('every block has the required properties of its type and every FAQPage question is on the page', async () => {
    const root = outputRoot(output)
    const failed: string[] = []
    for (const rel of (await listFiles(root)).filter((file) => file.endsWith('.html')))
      for (const problem of schemaProblems(await readText(root, rel)))
        failed.push(`${rel}: ${problem}`)
    expect(failed).toEqual([])
  })

  test('each page carries the types its kind needs, once', async () => {
    const root = outputRoot(output)
    const failed: string[] = []
    for (const rel of (await listFiles(root)).filter((file) => file.endsWith('.html'))) {
      const html = await readText(root, rel)
      const types = typesOf(jsonLdBlocks(html))
      const noindex = metaOf(html, 'robots')?.includes('noindex') === true
      const expected = ['Organization', 'WebSite']
      const landing = landingFile.test(rel)
      if (landing) expected.push('SoftwareApplication')
      if (guideOrAnalytics.test(rel) || entryPage.test(rel)) expected.push('Article')
      if (aboutPage.test(rel)) expected.push('ProfilePage')
      // A page kept out of every index has no trail; the home page is the top of every trail.
      if (!noindex && !landing) expected.push('BreadcrumbList')
      for (const type of expected)
        if (types.filter((found) => found === type).length !== 1)
          failed.push(`${rel}: not exactly one ${type}`)
      if (!landing && types.includes('SoftwareApplication'))
        failed.push(`${rel}: SoftwareApplication`)
      if (noindex && types.includes('BreadcrumbList'))
        failed.push(`${rel}: BreadcrumbList on a noindex page`)
    }
    expect(failed).toEqual([])
  })

  test('an Article names the page it is on and is never modified before it was published', async () => {
    const root = outputRoot(output)
    for (const rel of (await listFiles(root)).filter((file) => file.endsWith('.html'))) {
      const html = await readText(root, rel)
      const article = jsonLdBlocks(html).find((block) => block['@type'] === 'Article')
      if (article === undefined) continue
      expect(article.mainEntityOfPage).toBe(canonicalOf(html)!)
      expect(Date.parse(String(article.dateModified))).toBeGreaterThanOrEqual(
        Date.parse(String(article.datePublished)),
      )
    }
  })

  test("an Article's image is three crops, 16:9, 4:3 and 1:1, each a PNG of the build with at least 50,000 pixels", async () => {
    const root = outputRoot(output)
    const known = new Set(await listFiles(root))
    const failed: string[] = []
    let articles = 0
    for (const rel of [...known].filter((file) => file.endsWith('.html'))) {
      const article = jsonLdBlocks(await readText(root, rel)).find(
        (block) => block['@type'] === 'Article',
      )
      if (article === undefined) continue
      articles += 1
      const images = article.image as string[]
      if (images.length !== 3) {
        failed.push(`${rel}: ${images.length} images, not 3`)
        continue
      }
      const shapes: [number, number][] = [
        [16, 9],
        [4, 3],
        [1, 1],
      ]
      for (const [index, url] of images.entries()) {
        const path = new URL(url).pathname.slice(1)
        const size = known.has(path) ? pngSize(await readFile(join(root, path))) : undefined
        const [wide = 0, high = 0] = shapes[index] ?? []
        if (size === undefined) failed.push(`${rel}: ${path} is not a PNG in the build`)
        else if (size.width * high !== size.height * wide || size.width * size.height < 50000)
          failed.push(`${rel}: ${path} is ${size.width}x${size.height}, not ${wide}:${high}`)
      }
    }
    expect(articles).toBeGreaterThan(0)
    expect(failed).toEqual([])
  })

  test("an Article's author has a url that serves a profile page of that person", async () => {
    const root = outputRoot(output)
    const failed: string[] = []
    let articles = 0
    for (const rel of (await listFiles(root)).filter((file) => file.endsWith('.html'))) {
      const html = await readText(root, rel)
      const article = jsonLdBlocks(html).find((block) => block['@type'] === 'Article')
      if (article === undefined) continue
      articles += 1
      const author = article.author as { name?: string; url?: string }
      if (author.url !== `${origin}/about`) failed.push(`${rel}: author url ${author.url}`)
    }
    expect(articles).toBeGreaterThan(0)
    expect(failed).toEqual([])

    const html = await readText(root, 'about.html')
    expect(canonicalOf(html)).toBe(`${origin}/about`)
    const profile = jsonLdBlocks(html).find((block) => block['@type'] === 'ProfilePage')
    expect(profile?.mainEntity).toEqual({
      '@type': 'Person',
      name: 'Johannes Krumm',
      url: `${origin}/about`,
      sameAs: ['https://github.com/jkrumm', 'https://github.com/jkrumm/free-planning-poker'],
    })
  })

  test('the software application has no rating and is free', async () => {
    const home = jsonLdBlocks(await readText(outputRoot(output), 'index.html')).find(
      (block) => block['@type'] === 'SoftwareApplication',
    )
    expect(home).toBeDefined()
    expect(home).not.toHaveProperty('aggregateRating')
    expect(home).not.toHaveProperty('review')
    expect(home?.offers).toMatchObject({ price: '0' })
  })
})

describe('the pages of the production build', () => {
  test('/ carries Organization, WebSite and SoftwareApplication, and no questions', async () => {
    const html = await readText(outputRoot('production'), 'index.html')
    expect(typesOf(jsonLdBlocks(html))).toEqual(['Organization', 'WebSite', 'SoftwareApplication'])
  })

  test('/guide carries Article and BreadcrumbList, and FAQPage for the questions it prints', async () => {
    const html = await readText(outputRoot('production'), 'guide.html')
    expect(typesOf(jsonLdBlocks(html))).toEqual([
      'Organization',
      'WebSite',
      'Article',
      'BreadcrumbList',
      'FAQPage',
    ])
  })
})

test('a fixture page with questions prints them and marks them up from the same data', async () => {
  const html = await readText(outputRoot('fixture-production'), 'guides/published-guide.html')
  expect(typesOf(jsonLdBlocks(html))).toContain('FAQPage')
  expect(html).toContain('Why a fixture?')
})
