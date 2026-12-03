import { msg } from '@lingui/core/macro'
import { defineFeature } from '../../shell/feature.ts'
import { ThemeSection } from './theme-section.tsx'

/** The colour scheme, the first section of the settings sheet. */
export const feature = defineFeature({
  id: 'theme',
  settings: { title: msg`Appearance`, order: 10, Section: ThemeSection },
})
