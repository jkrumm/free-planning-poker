import { deferred } from '../../shell/deferred.tsx'
import { defineFeature } from '../../shell/feature.ts'

const ThemeSection = deferred(() => import('./theme-section.tsx'), 'ThemeSection')
/** The colour scheme, behind this device's step of the settings. */
export const feature = defineFeature({
  id: 'theme',
  settings: [{ group: 'device', order: 2, fold: true, Section: ThemeSection }],
})
