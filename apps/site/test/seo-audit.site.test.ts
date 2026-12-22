import { describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import { readContentIndex, readEntryDate, readPillarIndex } from '../src/lib/content-index.ts'
import { reportRoot } from '../src/lib/content-root.ts'
import { localePath, withPublished } from '../src/lib/translations.ts'
import { allOutputs, listFiles, outputRoot, readText, type Output } from './output.ts'
import {
  canonicalProblems,
  descriptionProblems,
  hreflangProblems,
  jsonLdProblems,
  pageFacts,
  sitemapProblems,
  sitemapUrls,
  titleProblems,
  urlOf,
  type PageFacts,
} from './seo.ts'

/** Every page of a build by its address. */
async function pagesOf(output: Output): Promise<Map<string, PageFacts>> {
  const root = outputRoot(output)
  const files = (await listFiles(root)).filter((file) => file.endsWith('.html'))
  const pages = await Promise.all(
    files.map(async (file) => pageFacts(file, await readText(root, file))),
  )
  return new Map(pages.map((page) => [urlOf(page.file), page]))
}

/** The content day of every dated page of a build, by address. */
function contentDays(output: Output): Map<string, string> {
  const content = output.startsWith('fixture')
    ? join(import.meta.dir, 'fixtures', 'content')
    : join(import.meta.dir, '..', 'src', 'content')
  const day = (date: Date) => date.toISOString().slice(0, 10)
  const url = (path: string) => `https://free-planning-poker.com${path}`
  return new Map([
    ...readContentIndex(content).map(
      ({ section, locale, id, data }) =>
        [
          url(localePath(locale, `/${section}/${id}`)),
          day(data.updated ?? data.published),
        ] as const,
    ),
    ...readPillarIndex().map(
      ({ locale, data }) => [url(localePath(locale, '/guide')), day(data.date)] as const,
    ),
    [url('/data'), day(readEntryDate(join(reportRoot, 'data.md')))],
  ])
}

describe.each(allOutputs)('the SEO audit, build %s', (output) => {
  test('every page passes the title, description, canonical, hreflang and JSON-LD rules', async () => {
    const pages = await pagesOf(output)
    expect(pages.size).toBeGreaterThan(0)
    const failed = [...pages.values()].flatMap((page) =>
      [
        ...titleProblems(page),
        ...descriptionProblems(page),
        ...canonicalProblems(page),
        ...hreflangProblems(page, pages),
        ...jsonLdProblems(page),
      ].map((problem) => `${page.file}: ${problem}`),
    )
    expect(failed).toEqual([])
  })

  test('the sitemap lists the indexable pages with their alternates and content days', async () => {
    const urls = sitemapUrls(await readText(outputRoot(output), 'sitemap-0.xml'))
    expect(urls.length).toBeGreaterThan(0)
    const problems = sitemapProblems(urls, await pagesOf(output), {
      beta: output.endsWith('beta'),
      // As package.json's build:published and build:fixtures publish them.
      languages: withPublished(
        output === 'published'
          ? 'de,es,fr,zh,pt-br'
          : output === 'fixture-production'
            ? 'de'
            : undefined,
      ),
      days: contentDays(output),
    })
    expect(problems).toEqual([])
  })
})
