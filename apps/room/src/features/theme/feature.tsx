import { msg } from '@lingui/core/macro'
import { deferred } from '../../shell/deferred.tsx'
import { defineFeature } from '../../shell/feature.ts'

const ThemeSection = deferred(() => import('./theme-section.tsx'), 'ThemeSection')
/** The colour scheme, the first section of the settings sheet. */
export const feature = defineFeature({
  id: 'theme',
  settings: { title: msg`Appearance`, order: 10, Section: ThemeSection },
})
