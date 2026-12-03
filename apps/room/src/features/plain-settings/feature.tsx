import { msg } from '@lingui/core/macro'
import { defineFeature } from '../../shell/feature.ts'
import { PlainTitle } from './settings.tsx'

/** The room's title as a panel; v9-room-address replaces it and deletes this line. */
export const feature = defineFeature({
  id: 'plain-settings',
  panel: { title: msg`Room title`, order: 30, Panel: PlainTitle },
})
