import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { withGuideFigures } from '../src/lib/guide-figures.ts'
import { listFiles, metaOf, outputRoot, readText, realOutputs } from './output.ts'

const pillarFile = join(import.meta.dir, '..', 'src', 'content', 'pillar', 'guide.md')
const pillar = readFileSync(pillarFile, 'utf8')
// The figures filled in and without the comments that name the page's stages.
const pillarBody = withGuideFigures(pillar.replace(/^---\n[\s\S]*?\n---\n/, '')).replace(
  /<!-- stage:[\w-]+ -->\n+/g,
  '',
)
const pillarHeading = /^heading: "(.*)"$/m.exec(pillar)?.[1] ?? ''
const pillarDescription = /^description: "(.*)"$/m.exec(pillar)?.[1]

// What the page adds to the Markdown's headings: the questions among the folded parts, then the list of linked terms.
const addedHeadings = ['Questions', 'Related terms']

describe.each(realOutputs)('the /guide twin, build %s', (output) => {
  test('sits at /guide.md with its address and updated date', async () => {
    const twin = await readText(outputRoot(output), 'guide.md')
    expect(twin).toContain('Address: https://free-planning-poker.com/guide\n')
    expect(twin).toContain('Updated: 2026-12-22\n')
  })

  test('holds the Markdown of the pillar, and the page holds the same headings in the same order', async () => {
    const twin = await readText(outputRoot(output), 'guide.md')
    expect(twin).toContain(pillarBody.trim())
    const page = await readText(outputRoot(output), 'guide.html')
    // The footer has headings of its own (its columns), so only the main part is read, without chapter 1's game.
    const html = (/<main[\s\S]*<\/main>/.exec(page)?.[0] ?? '').replace(
      /<astro-island[\s\S]*?<\/astro-island>/g,
      '',
    )
    // The headings of Markdown carry an anchor link (basalt-ui's Markdown option), so the tags inside are cut.
    const pageHeadings = [...html.matchAll(/<h([1-3])[^>]*>(.*?)<\/h\1>/g)].map((match) =>
      (match[2] ?? '').replace(/<[^>]*>/g, ''),
    )
    const twinHeadings = [
      pillarHeading,
      ...pillarBody
        .split('\n')
        .filter((line) => /^#{1,3} /.test(line))
        .map((line) => line.replace(/^#{1,3} /, '')),
    ]
    expect(pageHeadings.filter((heading) => !addedHeadings.includes(heading))).toEqual(twinHeadings)
    expect(pageHeadings.filter((heading) => addedHeadings.includes(heading))).toEqual(addedHeadings)
  })

  test('has the description of the page', async () => {
    const html = await readText(outputRoot(output), 'guide.html')
    expect(metaOf(html, 'description')).toBe(pillarDescription)
  })
})

describe('content twins over the fixture content', () => {
  test('a published entry has its twin: title, address, updated date and its Markdown', async () => {
    const root = outputRoot('fixture-production')
    expect(await listFiles(root)).toContain('guides/published-guide.md')
    const twin = await readText(root, 'guides/published-guide.md')
    expect(twin).toContain(
      '# Published guide\n\nAddress: https://free-planning-poker.com/guides/published-guide\nUpdated: 2026-11-01\n',
    )
    expect(twin).toContain('A *published* page with <em>inline</em> text.')
  })
})
