// The words of /analytics in the language of its path. A language adds strings.stats.<locale>.ts with a named export `stats`,
// found by file name, and the page exists in that language from then on (lib/translations.ts). No bun test may call
// statsWords for a translation: import.meta.glob exists only in the Astro build.
import type { LandingLocale } from './data/landing-languages.ts'
import { statsStrings, type StatsWords } from './strings.stats.en.ts'

export function statsWords(locale: LandingLocale): StatsWords {
  if (locale === 'en') return statsStrings
  const files = import.meta.glob<{ stats: StatsWords }>(
    ['./strings.stats.*.ts', '!./strings.stats.en.ts', '!./strings.stats.test.ts'],
    { eager: true },
  )
  const file = files[`./strings.stats.${locale}.ts`]
  if (file === undefined) throw new Error(`no statistics words for ${locale}`)
  return file.stats
}
