import { deferred } from '../../shell/deferred.tsx'
import { defineFeature } from '../../shell/feature.ts'
import { useRoomContext } from '../../shell/room-context.tsx'

// Nothing is news before the first seat, so what tells it is a chunk of its own (scripts/budget.ts).
const PresenceNotices = deferred(() => import('./presence-notices.tsx'), 'PresenceNotices')

function Presence() {
  return useRoomContext().drawn ? <PresenceNotices /> : null
}

/**
 * Who comes and goes (docs/v9/UX.md): a toast when somebody joins, leaves or is removed. When one is due is
 * room-core's `noticesBetween`; the device's `prefs.notices` turns them all off.
 */
export const feature = defineFeature({
  id: 'presence',
  observer: Presence,
})
