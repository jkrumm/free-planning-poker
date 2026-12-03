import { msg } from '@lingui/core/macro'
import { defineFeature } from '../../shell/feature.ts'
import { TopicsPanel } from './panel.tsx'

/**
 * The topic queue as a panel (docs/v9/UX.md, Decks and facilitation: Topics): type, paste a list or drop a tracker's
 * CSV export, reorder, rename and remove, and correct a final value.
 */
export const feature = defineFeature({
  id: 'topics',
  panel: { title: msg`Topics`, order: 20, Panel: TopicsPanel },
})
