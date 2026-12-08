import { msg } from '@lingui/core/macro'
import { deferred } from '../../shell/deferred.tsx'
import { defineFeature } from '../../shell/feature.ts'
import { SummaryOffer } from './offer.tsx'

const SummaryPanel = deferred(() => import('./panel.tsx'), 'SummaryPanel')
/**
 * The session summary as a panel (docs/v9/UX.md, Flows: Ending a session): every topic with its final value, spread,
 * rounds and duration from `GET /api/rooms/:slug/summary`, copied as Markdown or exported as CSV, and offered when the
 * queue has run out.
 */
export const feature = defineFeature({
  id: 'summary',
  panel: { title: msg`Summary`, order: 30, Panel: SummaryPanel },
  observer: SummaryOffer,
})
