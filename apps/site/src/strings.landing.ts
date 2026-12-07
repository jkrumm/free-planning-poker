// The words of each landing page version, by its locale (data/landing-languages.ts).
import type { LandingLocale } from './data/landing-languages.ts'
import { chromeDe, landingDe } from './strings.landing.de.ts'
import { landing as landingEn } from './strings.landing.en.ts'
import type { LandingWords } from './strings.landing.en.ts'
import { chromeEs, landingEs } from './strings.landing.es.ts'
import { chromeFr, landingFr } from './strings.landing.fr.ts'
import { chromePtBr, landingPtBr } from './strings.landing.pt-br.ts'
import { chromeZh, landingZh } from './strings.landing.zh.ts'
import { strings, type ChromeStrings } from './strings.en.ts'

export const landingStrings: Record<
  LandingLocale,
  { chrome: ChromeStrings; landing: LandingWords }
> = {
  en: { chrome: strings, landing: landingEn },
  de: { chrome: chromeDe, landing: landingDe },
  es: { chrome: chromeEs, landing: landingEs },
  fr: { chrome: chromeFr, landing: landingFr },
  zh: { chrome: chromeZh, landing: landingZh },
  'pt-br': { chrome: chromePtBr, landing: landingPtBr },
}
