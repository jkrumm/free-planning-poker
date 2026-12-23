// Every visible word of the documentation index at /docs (components/docs/index-page.astro) in English, and docsIndexWords
// for a language: strings.docs-index.<locale>.ts with a named export `words`, found by file name like strings.frame.ts, with
// the same groups and slugs. The pages' own titles and descriptions come from the docs collection; the words only group them.
// No bun test may call docsIndexWords for a translation: import.meta.glob exists only in the Astro build.
import type { LandingLocale } from './data/landing-languages.ts'
import { strings } from './strings.en.ts'
import type { Words } from './strings.words.ts'

export const docsIndex = {
  title: 'Documentation',
  description:
    'How Free Planning Poker works: start a room, play a round, run your room, and what to do when something goes wrong.',
  lead: 'How Free Planning Poker works, one page per feature. New here? Start with the first page, then read the group you need.',
  start: { label: 'Start here', more: 'Read the first page' },
  pages: (count: number) => (count === 1 ? '1 page' : `${count} pages`),
  contributors: strings.docs.contributors,
  contributorsHref: strings.docs.contributorsHref,
  built: 'How the room is built, with its rules and simulator to try.',
  groups: [
    {
      id: 'start',
      icon: 'door',
      title: 'Start a room',
      text: 'Make a room, find it again and give it a name.',
      pages: ['new-room', 'your-rooms', 'room-names'],
    },
    {
      id: 'play',
      icon: 'cards',
      title: 'Play a round',
      text: 'The table, the round and the topics, from the first card to the final value.',
      pages: ['table', 'rounds', 'topics', 'summary', 'insights'],
    },
    {
      id: 'room',
      icon: 'sliders',
      title: 'Run your room',
      text: 'Who gets in, how the room behaves and how it looks.',
      pages: ['invite-and-lock', 'settings', 'light-and-dark', 'languages', 'join-and-leave'],
    },
    {
      id: 'help',
      icon: 'life',
      title: 'When something is off',
      text: 'The connection, errors and how to tell us.',
      pages: ['connection', 'feedback'],
    },
  ],
} as const

/** The words of the index in any language: every literal widened, `pages` the plural of the count. */
export type DocsIndexWords = Words<Omit<typeof docsIndex, 'pages'>> & {
  pages: (count: number) => string
  /** The page's <title> where a search phrase differs from its heading. */
  seoTitle?: string
}

export function docsIndexWords(locale: LandingLocale): DocsIndexWords {
  if (locale === 'en') return docsIndex
  const files = import.meta.glob<{ words: DocsIndexWords }>(
    ['./strings.docs-index.*.ts', '!./strings.docs-index.test.ts'],
    { eager: true },
  )
  const file = files[`./strings.docs-index.${locale}.ts`]
  if (file === undefined) throw new Error(`no documentation index words for ${locale}`)
  return file.words
}
