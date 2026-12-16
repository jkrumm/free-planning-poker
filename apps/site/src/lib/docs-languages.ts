/**
 * The answer to "are these pages translated too?" on /docs/languages: the English entry writes a marker, and the page puts
 * in the languages this build has that page in, so the sentence cannot contradict a published translation.
 */
import { strings } from '../strings.en.ts'
import type { Target } from './target.ts'
import {
  type LandingLanguage,
  landingLanguages,
  type PageIndex,
  readPageIndex,
  shownLocales,
} from './translations.ts'

/** What the frontmatter writes in place of the answer. */
export const documentationLanguages = '{documentationLanguages}'

const page = '/docs/languages'

function documentationAnswer(
  target: Target,
  index: PageIndex,
  languages: readonly LandingLanguage[],
): string {
  const { englishOnly, translated, and, names } = strings.docsLanguages
  const others = shownLocales(page, target, index, languages).filter((locale) => locale !== 'en')
  if (others.length === 0) return englishOnly
  const listed = others.map((locale) => names[locale])
  const last = listed.pop() ?? ''
  const list = listed.length === 0 ? last : `${listed.join(', ')} ${and} ${last}`
  return translated.replace('{languages}', list)
}

/** The questions of a page, with the marker answered; every other answer as written. */
export function withDocumentationLanguages<T extends { answer: string }>(
  questions: readonly T[],
  target: Target,
  index: PageIndex = readPageIndex(),
  languages: readonly LandingLanguage[] = landingLanguages,
): T[] {
  return questions.map((item) =>
    item.answer === documentationLanguages
      ? { ...item, answer: documentationAnswer(target, index, languages) }
      : item,
  )
}
