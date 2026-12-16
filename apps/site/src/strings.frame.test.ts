import { expect, test } from 'bun:test'
import { readdirSync } from 'node:fs'
import { strings } from './strings.en.ts'
import { extras, type ArticleWords } from './strings.frame.ts'

const english: ArticleWords = {
  titlePrefix: strings.titlePrefix,
  questionsHeading: strings.questionsHeading,
  updatedLabel: strings.updatedLabel,
  byline: strings.byline,
  onThisPage: strings.onThisPage,
  breadcrumbHome: strings.breadcrumbHome,
  sectionNames: strings.sectionNames,
  relatedTerms: strings.relatedTerms,
  inTheGuide: strings.inTheGuide,
  moreGuides: strings.moreGuides,
  pillarGuide: strings.pillarGuide,
  article: strings.article,
  docs: strings.docs,
  search: strings.search,
  vs: strings.vs,
  ...extras,
}

/** Every string of a words object with its path: `article.figures.split`. */
function leaves(value: unknown, path: string[] = []): [string, string][] {
  if (typeof value === 'string') return [[path.join('.'), value]]
  return Object.entries(value as object).flatMap(([key, child]) => leaves(child, [...path, key]))
}

const files = readdirSync(import.meta.dir).filter(
  (name) => /^strings\.frame\..+\.ts$/.test(name) && !name.endsWith('.test.ts'),
)

test('German has its frame words', () => {
  expect(files).toContain('strings.frame.de.ts')
})

test.each(files)('%s fills every English key with words of its own', async (name) => {
  const { article } = (await import(`./${name}`)) as { article: ArticleWords }
  const reference = new Map(leaves(english))
  const translated = leaves(article)
  expect(translated.map(([path]) => path).toSorted()).toEqual([...reference.keys()].toSorted())
  expect(translated.filter(([, value]) => value.trim() === '')).toEqual([])
  expect(article.titlePrefix).toBe(english.titlePrefix)
  // The title prefix is the brand: the same in every language, as checked above.
  const untranslated = translated.filter(
    ([path, value]) =>
      path !== 'titlePrefix' && value.split(' ').length > 3 && value === reference.get(path),
  )
  expect(untranslated).toEqual([])
})
