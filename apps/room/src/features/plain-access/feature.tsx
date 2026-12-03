import { msg } from '@lingui/core/macro'
import { defineFeature } from '../../shell/feature.ts'
import { useRoomContext } from '../../shell/room-context.tsx'
import { Access } from './access.tsx'
import { Invite } from './invite.tsx'
import { ChangedHandsScreen, LockedScreen } from './screens.tsx'

function PlainAccess() {
  const { view, slug } = useRoomContext()
  if (view === null) return null
  return (
    <>
      <Invite view={view} />
      <Access view={view} slug={slug} />
    </>
  )
}

/**
 * The plain room's invite link, lock and address booking as a panel, with its locked and changed-hands screens.
 * v9-room-access takes the invite, the lock and the locked screen out of it; v9-room-address the name and the
 * changed-hands screen; the last of the two deletes this directory and its line.
 */
export const feature = defineFeature({
  id: 'plain-access',
  panel: { title: msg`Invite, lock and address`, order: 40, Panel: PlainAccess },
  screens: { locked: LockedScreen, 'changed-hands': ChangedHandsScreen },
})
