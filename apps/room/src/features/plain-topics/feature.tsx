import { msg } from '@lingui/core/macro'
import { defineFeature } from '../../shell/feature.ts'
import { PlainTopics } from './topics.tsx'

/** The plain room's topic queue as a panel; v9-room-topics deletes this directory and its line. */
export const feature = defineFeature({
  id: 'plain-topics',
  panel: { title: msg`Topics`, order: 20, Panel: PlainTopics },
})
