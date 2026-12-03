import { msg } from '@lingui/core/macro'
import { defineFeature } from '../../shell/feature.ts'
import { FeedbackPanel } from './panel.tsx'

/**
 * The feedback form: a panel beside the table from 1100 px, a menu item below that, sent through the API's feedback
 * route (docs/v9/ARCHITECTURE.md, HTTP API). The route and its limits are the API's; the form sends no address of the room.
 */
export const feature = defineFeature({
  id: 'feedback',
  panel: { title: msg`Send feedback`, order: 50, Panel: FeedbackPanel },
})
