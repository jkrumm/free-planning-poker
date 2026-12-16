import { afterAll, describe, expect, test } from 'bun:test'
import { join } from 'node:path'
import { entryFile, tempSite } from '../../test/temp-site.ts'
import { readContentIndex, readPillarIndex } from './content-index.ts'

const fixtures = join(import.meta.dir, '..', '..', 'test', 'fixtures', 'content')

describe('readContentIndex over the fixture content', () => {
  const index = readContentIndex(fixtures)
  const find = (id: string, locale = 'en') =>
    index.find((entry) => entry.id === id && entry.locale === locale)

  test('reads the draft flag of every entry, and the published date', () => {
    expect(find('draft-guide')).toMatchObject({ section: 'guides', data: { draft: true } })
    expect(find('published-guide')?.data.draft).toBe(false)
    expect(find('published-guide')?.data.published.toISOString().slice(0, 10)).toBe('2026-11-01')
  })

  test('reads MDX entries too, and leaves out files whose name starts with an underscore', () => {
    expect(find('mdx-doc')?.section).toBe('docs')
    expect(index.some((entry) => entry.id.startsWith('_'))).toBe(false)
  })

  test('the only translations are the German ones that test the translated routes', () => {
    expect(
      index
        .filter((entry) => entry.locale !== 'en')
        .map(({ section, locale, id }) => `${locale} ${section}/${id}`)
        .toSorted((a, b) => a.localeCompare(b)),
    ).toEqual([
      'de blog/published-post',
      'de docs/published-doc',
      'de glossary/published-term',
      'de guides/draft-guide',
      'de guides/published-guide',
    ])
    expect(find('published-guide', 'de')?.data.draft).toBe(false)
  })
})

describe('a translation in a locale folder', () => {
  const site = tempSite({
    'content/guides/decks.md': entryFile({ published: '2026-11-22', updated: '2026-12-01' }),
    'content/guides/de/decks.md': entryFile({ published: '2026-11-22', draft: 'true' }),
    'content/guides/de/_notes.md': entryFile({ published: '2026-11-22' }),
    'content/guides/deep/dive.md': entryFile({ published: '2026-11-22' }),
    'pillar/guide.md': entryFile({ published: '2026-11-22', updated: '2026-12-09' }),
    'pillar/pt-br/guide.md': entryFile({
      published: '2026-11-22',
      updated: '2026-12-12',
      draft: 'true',
    }),
  })
  afterAll(site.remove)

  test('is indexed under its slug with its locale; a folder that is no locale stays in the id', () => {
    const entries = readContentIndex(site.content).map(({ locale, id, data }) => ({
      locale,
      id,
      draft: data.draft,
    }))
    expect(
      entries.toSorted((a, b) => `${a.locale}${a.id}`.localeCompare(`${b.locale}${b.id}`)),
    ).toEqual([
      { locale: 'de', id: 'decks', draft: true },
      { locale: 'en', id: 'decks', draft: false },
      { locale: 'en', id: 'deep/dive', draft: false },
    ])
  })

  test('readPillarIndex lists the pillar of each locale with its draft flag and date', () => {
    expect(
      readPillarIndex(site.pillar).map(({ locale, data }) => ({
        locale,
        draft: data.draft,
        date: data.date.toISOString().slice(0, 10),
      })),
    ).toEqual([
      { locale: 'en', draft: false, date: '2026-12-09' },
      { locale: 'pt-br', draft: true, date: '2026-12-12' },
    ])
  })
})
