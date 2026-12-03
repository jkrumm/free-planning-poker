import { defineFeature } from '../../shell/feature.ts'
import { CopiedNotice } from './copied-notice.tsx'
import { Switcher } from './switcher.tsx'

/**
 * The way back: the switcher in the room's bar and the line a new room says about its invite link. The page at
 * `/room` is `home-page.tsx`, mounted by its route.
 */
export const feature = defineFeature({
  id: 'home',
  header: [{ slot: 'switcher', order: 10, Item: Switcher }],
  observer: CopiedNotice,
})
