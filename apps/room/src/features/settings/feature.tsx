import { msg } from '@lingui/core/macro'
import { defineFeature } from '../../shell/feature.ts'
import { Settings } from './settings.tsx'

/** Everything a person or a room can set, apart from the lock and the address; the first section of the settings sheet. */
export const feature = defineFeature({
  id: 'settings',
  settings: { title: msg`Room and profile`, order: 5, Section: Settings },
})
