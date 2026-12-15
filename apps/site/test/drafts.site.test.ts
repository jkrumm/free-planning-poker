import { describe, expect, test } from 'bun:test'
import { canonicalOf, listFiles, metaOf, outputRoot, readText, realOutputs } from './output.ts'
import { labVariants } from '../src/lib/lab.ts'

const draftPage = 'guides/draft-guide.html'
const productionRoot = outputRoot('fixture-production')
const betaRoot = outputRoot('fixture-beta')

describe('production build of the fixture content', () => {
  test('a published entry has a route, written from MDX too', async () => {
    const files = await listFiles(productionRoot)
    expect(files).toContain('guides/published-guide.html')
    expect(files).toContain('docs/mdx-doc.html')
    expect(await readText(productionRoot, 'docs/mdx-doc.html')).toContain('<h1')
  })

  test('a draft has no route, and a section holding only drafts has no index', async () => {
    const files = await listFiles(productionRoot)
    expect(files).not.toContain(draftPage)
    expect(files).not.toContain('glossary/draft-term.html')
    expect(files).not.toContain('glossary.html')
  })

  test('no file names a draft, in an index or anywhere else', async () => {
    const files = await listFiles(productionRoot)
    for (const rel of files) {
      const text = await readText(productionRoot, rel)
      expect(text).not.toContain('draft-guide')
      expect(text).not.toContain('draft-term')
    }
  })

  test('the index lists the published entry', async () => {
    const index = await readText(productionRoot, 'guides.html')
    expect(index).toContain('href="/guides/published-guide"')
    expect(index).not.toContain('Draft guide')
  })

  test('the questions are on the page as plain text', async () => {
    const page = await readText(productionRoot, 'guides/published-guide.html')
    expect(page).toContain('<dt>Why a fixture?</dt>')
    expect(page).toContain('<dd>Because the draft rule needs content to act on.</dd>')
  })
})

describe('beta build of the fixture content', () => {
  test('a draft is built with a draft line, robots noindex and the production canonical', async () => {
    const page = await readText(betaRoot, draftPage)
    expect(metaOf(page, 'robots')).toBe('noindex, nofollow')
    expect(page).toContain('Draft: this page is not published yet.')
    expect(canonicalOf(page)).toBe('https://free-planning-poker.com/guides/draft-guide')
  })

  test('a published entry on beta is not marked', async () => {
    const page = await readText(betaRoot, 'guides/published-guide.html')
    expect(metaOf(page, 'robots')).toBe('index, follow')
    expect(page).not.toContain('Draft:')
  })

  test('the lists show the draft, marked', async () => {
    expect(await readText(betaRoot, 'guides.html')).toContain('href="/guides/draft-guide"')
    expect(await listFiles(betaRoot)).toContain('glossary/draft-term.html')
  })
})

// The landing challengers (plan rows land-fpp-a, land-fpp-b, and the design session's /lab/hand) live on the beta host only, outside every index.
describe('the lab challengers', () => {
  test('no production file is under /lab or names it', async () => {
    for (const output of ['production', 'fixture-production'] as const) {
      const root = outputRoot(output)
      const files = await listFiles(root)
      expect(files.filter((rel) => rel.startsWith('lab/') || rel.startsWith('lab.'))).toEqual([])
      for (const rel of files) {
        if (!/\.(?:html|xml|txt|md|json|js|css)$/.test(rel)) continue
        expect({ rel, named: (await readText(root, rel)).includes('/lab/') }).toEqual({
          rel,
          named: false,
        })
      }
    }
  })

  test('the beta build serves every challenger, noindex and outside the sitemap and llms.txt', async () => {
    const root = outputRoot('beta')
    for (const variant of labVariants)
      expect(metaOf(await readText(root, `lab/${variant}.html`), 'robots')).toBe(
        'noindex, nofollow',
      )
    expect(await readText(root, 'sitemap-0.xml')).not.toContain('/lab/')
    expect(await readText(root, 'llms.txt')).not.toContain('/lab/')
    for (const output of realOutputs) {
      const home = await readText(outputRoot(output), 'index.html')
      expect(home).not.toContain('href="/lab')
    }
  })
})
