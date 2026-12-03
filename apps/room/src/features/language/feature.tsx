import { msg } from '@lingui/core/macro'
import { defineFeature } from '../../shell/feature.ts'
import { LanguageSection } from './language-section.tsx'

/** The language switch, in the room's settings sheet (outside a room it sits in the app's header). */
export const feature = defineFeature({
  id: 'language',
  settings: { title: msg`Language`, order: 20, Section: LanguageSection },
})
