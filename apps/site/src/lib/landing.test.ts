import { describe, expect, test } from 'bun:test'
import { alternatesOf, publishedLanguages, translatedPaths, withPublished } from './landing.ts'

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
    expect(alternatesOf('/guide', german)).toEqual([])
  })
})
