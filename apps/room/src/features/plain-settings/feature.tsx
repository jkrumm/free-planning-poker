import { msg } from '@lingui/core/macro'
import { defineFeature } from '../../shell/feature.ts'
import { PlainSettings } from './settings.tsx'

/** The plain room's settings as a panel; v9-room-settings moves them into the settings sheet and deletes this line. */
export const feature = defineFeature({
  id: 'plain-settings',
  panel: { title: msg`Room settings`, order: 30, Panel: PlainSettings },
})
