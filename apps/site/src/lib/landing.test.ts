import { afterAll, describe, expect, test } from 'bun:test'
import { entryFile, tempSite } from '../../test/temp-site.ts'
import { alternatesOf, publishedLanguages, translatedPaths, withPublished } from './landing.ts'
import { readPageIndex } from './translations.ts'

const drafts = withPublished(undefined)
const german = withPublished('de')

describe('the landing page languages', () => {
  test('only English is published', () => {
    expect(publishedLanguages(drafts).map((language) => language.locale)).toEqual(['en'])
  })

  test('a draft is built on beta only', () => {
    expect(translatedPaths('fr', 'production', drafts)).toEqual([])
    expect(translatedPaths('fr', 'beta', drafts)).toHaveLength(1)
    expect(translatedPaths('de', 'production', german)).toHaveLength(1)
  })

  test('withPublished publishes the landing page and the content of the locales it names', () => {
    const de = german.find((language) => language.locale === 'de')
    const fr = german.find((language) => language.locale === 'fr')
    expect([de?.data.draft, de?.content.draft, fr?.data.draft, fr?.content.draft]).toEqual([
      false,
      false,
      true,
      true,
    ])
  })

  test('no alternates while English stands alone', () => {
    expect(alternatesOf('/', drafts)).toEqual([])
  })

  test('published versions name each other and x-default; drafts and other pages name nothing', () => {
    const set = [
      { hreflang: 'en', href: 'https://free-planning-poker.com/' },
      { hreflang: 'de', href: 'https://free-planning-poker.com/de' },
      { hreflang: 'x-default', href: 'https://free-planning-poker.com/' },
    ]
    expect(alternatesOf('/', german)).toEqual(set)
    expect(alternatesOf('/de', german)).toEqual(set)
    expect(alternatesOf('/fr', german)).toEqual([])
    // A page with no German version (`/guide` has one since pillar/de/guide.md).
    expect(alternatesOf('/analytics', german)).toEqual([])
  })
})

describe('a translation in a de/ folder', () => {
  const site = tempSite({
    'content/glossary/spread.md': entryFile({ published: '2026-11-22' }),
    'content/glossary/de/spread.md': entryFile({ published: '2026-11-22' }),
    'content/glossary/velocity.md': entryFile({ published: '2026-11-22' }),
    'pillar/guide.md': entryFile({ published: '2026-11-22' }),
  })
  afterAll(site.remove)
  const index = readPageIndex(site)

  test('names its English source and x-default, and the source names it', () => {
    const set = [
      { hreflang: 'en', href: 'https://free-planning-poker.com/glossary/spread' },
      { hreflang: 'de', href: 'https://free-planning-poker.com/de/glossary/spread' },
      { hreflang: 'x-default', href: 'https://free-planning-poker.com/glossary/spread' },
    ]
    expect(alternatesOf('/de/glossary/spread', german, index)).toEqual(set)
    expect(alternatesOf('/glossary/spread', german, index)).toEqual(set)
  })

  test('a page only English has names nothing, nor does a draft language', () => {
    expect(alternatesOf('/glossary/velocity', german, index)).toEqual([])
    expect(alternatesOf('/glossary/spread', drafts, index)).toEqual([])
  })
})
