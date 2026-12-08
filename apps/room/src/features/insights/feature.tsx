import { msg } from '@lingui/core/macro'
import { deferred } from '../../shell/deferred.tsx'
import { defineFeature } from '../../shell/feature.ts'

const InsightsPanel = deferred(() => import('./panel.tsx'), 'InsightsPanel')
/**
 * The room's history as figures: rounds per session, the share of rounds with consensus, the typical spread, the time to
 * reveal and how often each card wins (docs/v9/UX.md, Insights). One panel; it reads `GET /api/rooms/:slug/topics` and
 * builds every figure on the client (`insights.rules.ts`), so the API gains no route.
 */
export const feature = defineFeature({
  id: 'insights',
  panel: { title: msg`Insights`, order: 30, Panel: InsightsPanel },
})
