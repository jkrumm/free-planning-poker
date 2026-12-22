// The words of the guide's stages in each language (components/guide), beside its Markdown in content/pillar.
import type { LandingLocale } from './data/landing-languages.ts'
import { guideDe } from './strings.guide.de.ts'
import { guide, type GuideWords } from './strings.guide.en.ts'
import { guideEs } from './strings.guide.es.ts'
import { guideFr } from './strings.guide.fr.ts'
import { guidePtBr } from './strings.guide.pt-br.ts'
import { guideZh } from './strings.guide.zh.ts'

export type { GuideWords }

export const guideStrings: Record<LandingLocale, GuideWords> = {
  en: guide,
  de: guideDe,
  es: guideEs,
  fr: guideFr,
  zh: guideZh,
  'pt-br': guidePtBr,
}
