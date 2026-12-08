import { defineFeature } from '../../shell/feature.ts'
import { SummaryOffer } from './offer.tsx'

/**
 * The session summary (docs/v9/UX.md, Flows: Ending a session): every topic with its final value, spread, rounds and
 * duration from `GET /api/rooms/:slug/summary`, copied as Markdown or exported as CSV. It is drawn in the Topics panel,
 * under the queue (`SummaryPanel`, features/topics/panel.tsx), so the export sits with the topics; this feature offers
 * it when the queue has run out.
 */
export const feature = defineFeature({
  id: 'summary',
  observer: SummaryOffer,
})
