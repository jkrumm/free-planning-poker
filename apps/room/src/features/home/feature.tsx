import { deferred } from '../../shell/deferred.tsx'
import { defineFeature } from '../../shell/feature.ts'
import { CopiedNotice } from './copied-notice.tsx'
import { Switcher } from './switcher.tsx'

const NoRoomScreen = deferred(() => import('./no-room-screen.tsx'), 'NoRoomScreen')

/**
 * The way back: the switcher in the room's bar, the line a new room says about its invite link and the screen of an
 * address no room holds. The page at `/room` is `home-page.tsx`, mounted by its route.
 */
export const feature = defineFeature({
  id: 'home',
  header: [{ slot: 'switcher', order: 10, Item: Switcher }],
  screens: { 'no-room': NoRoomScreen },
  observer: CopiedNotice,
})
