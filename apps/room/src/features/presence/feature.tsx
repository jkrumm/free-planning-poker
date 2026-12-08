import { defineFeature } from '../../shell/feature.ts'
import { PresenceNotices } from './presence-notices.tsx'

/**
 * Who comes and goes (docs/v9/UX.md): a toast when somebody joins, leaves or is removed. When one is due is
 * room-core's `noticesBetween`; the device's `prefs.notices` turns them all off.
 */
export const feature = defineFeature({
  id: 'presence',
  observer: PresenceNotices,
})
