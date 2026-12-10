import { deferred } from '../../shell/deferred.tsx'
import { defineFeature } from '../../shell/feature.ts'

const LanguageSection = deferred(() => import('./language-section.tsx'), 'LanguageSection')
/** The language switch, in the room's settings sheet (outside a room it sits in the app's header). */
export const feature = defineFeature({
  id: 'language',
  settings: [{ group: 'device', order: 3, fold: true, Section: LanguageSection }],
})
