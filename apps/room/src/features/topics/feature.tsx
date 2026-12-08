import { msg } from '@lingui/core/macro'
import { deferred } from '../../shell/deferred.tsx'
import { defineFeature } from '../../shell/feature.ts'

const TopicsPanel = deferred(() => import('./panel.tsx'), 'TopicsPanel')
/**
 * The topic queue as a panel (docs/v9/UX.md, Decks and facilitation: Topics): type, paste a list or drop a tracker's
 * CSV export, reorder, rename and remove, and correct a final value.
 */
export const feature = defineFeature({
  id: 'topics',
  panel: { title: msg`Topics`, order: 20, Panel: TopicsPanel },
})
