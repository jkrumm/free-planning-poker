import { msg } from '@lingui/core/macro'
import { defineFeature } from '../../shell/feature.ts'
import { useRoomContext } from '../../shell/room-context.tsx'
import { Address } from './address.tsx'
import { ChangedHandsScreen } from './screens.tsx'

function PlainAccess() {
  const { view, slug } = useRoomContext()
  if (view === null) return null
  return <Address view={view} slug={slug} />
}

/**
 * The plain room's address booking as a panel, with its changed-hands screen. v9-room-address replaces both and
 * deletes this directory and its line.
 */
export const feature = defineFeature({
  id: 'plain-access',
  panel: { title: msg`Room address`, order: 40, Panel: PlainAccess },
  screens: { 'changed-hands': ChangedHandsScreen },
})
