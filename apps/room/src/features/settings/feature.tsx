import { msg } from '@lingui/core/macro'
import { defineFeature } from '../../shell/feature.ts'
import { Settings } from './settings.tsx'

/** Everything a person or a room can set, apart from the lock and the address; in the sheet after the lock. */
export const feature = defineFeature({
  id: 'settings',
  settings: { title: msg`Room and profile`, order: 6, Section: Settings },
})
