// The words of a page in a language other than English that the landing translations do not carry: the frame and the
// article pages. A language adds strings.frame.<locale>.ts with a named export `article`, found here by file name. No bun
// test may call frameWords for a translation: import.meta.glob exists only in the Astro build.
import type { LandingLocale } from './data/landing-languages.ts'
import { strings, type ChromeStrings } from './strings.en.ts'
import { landingStrings } from './strings.landing.ts'
import type { Words } from './strings.words.ts'

type Extras = {
  languages: string
  glossaryIndex: { title: string; description: string }
  feed: { title: string; description: string }
}

export type ArticleWords = Words<
  Pick<
    typeof strings,
    | 'titlePrefix'
    | 'questionsHeading'
    | 'updatedLabel'
    | 'byline'
    | 'onThisPage'
    | 'breadcrumbHome'
    | 'sectionNames'
    | 'relatedTerms'
    | 'inTheGuide'
    | 'moreGuides'
    | 'pillarGuide'
    | 'article'
    | 'search'
    | 'vs'
  > & { docs: Omit<(typeof strings)['docs'], 'indexTitle' | 'indexDescription'> }
> &
  Words<Extras>

export type FrameWords = ChromeStrings & ArticleWords

export const extras: Extras = {
  languages: 'Languages',
  glossaryIndex: {
    title: 'Glossary',
    description:
      'Short definitions of the terms a team looks up when it estimates: story points, the Fibonacci sequence, spread, consensus and more.',
  },
  feed: {
    title: 'Free Planning Poker blog',
    description: 'Articles from the Free Planning Poker project.',
  },
}

export function frameWords(locale: LandingLocale): FrameWords {
  if (locale === 'en') return { ...strings, ...extras }
  const files = import.meta.glob<{ article: ArticleWords }>(
    ['./strings.frame.*.ts', '!./strings.frame.test.ts'],
    { eager: true },
  )
  const file = files[`./strings.frame.${locale}.ts`]
  if (file === undefined) throw new Error(`no frame words for ${locale}`)
  return { ...landingStrings[locale].chrome, ...file.article }
}
