import { msg } from '@lingui/core/macro'
import { deferred } from '../../shell/deferred.tsx'
import { defineFeature } from '../../shell/feature.ts'

const FeedbackPanel = deferred(() => import('./panel.tsx'), 'FeedbackPanel')
/**
 * The feedback form: a rail panel from 700 px that no rail icon opens (the bar's help button, `?panel=feedback`; below 700 px the bar's menu), a sheet below, sent through the API's feedback
 * route (docs/v9/ARCHITECTURE.md, HTTP API). The route and its limits are the API's; the form sends no address of the room.
 */
export const feature = defineFeature({
  id: 'feedback',
  panel: { title: msg`Send feedback`, order: 50, Panel: FeedbackPanel },
})
