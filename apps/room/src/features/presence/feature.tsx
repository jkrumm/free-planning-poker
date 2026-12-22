import { useAppEnv } from '../../app-env.tsx'
import { deferred } from '../../shell/deferred.tsx'
import { defineFeature } from '../../shell/feature.ts'
import { useRoomContext } from '../../shell/room-context.tsx'

// Nothing is news before the first seat, so what tells it is a chunk of its own (scripts/budget.ts).
const PresenceNotices = deferred(() => import('./presence-notices.tsx'), 'PresenceNotices')

const StorageNotice = deferred(() => import('./storage-notice.tsx'), 'StorageNotice')

function Presence() {
  const { keepsStorage } = useAppEnv()
  return useRoomContext().drawn ? (
    <>
      <PresenceNotices />
      {keepsStorage ? null : <StorageNotice />}
    </>
  ) : null
}

/**
 * Who comes and goes (docs/v9/UX.md): a toast when somebody joins, leaves or is removed. When one is due is
 * room-core's `noticesBetween`; the device's `prefs.notices` turns them all off, but not the one that a browser which
 * keeps nothing loses the seat on a reload.
 */
export const feature = defineFeature({
  id: 'presence',
  observer: Presence,
})
