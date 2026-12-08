import { msg } from '@lingui/core/macro'
import { deferred } from '../../shell/deferred.tsx'
import { defineFeature } from '../../shell/feature.ts'
import { InviteButton } from './invite-button.tsx'
import { InviteCenter } from './invite-center.tsx'

const LockSection = deferred(() => import('./lock-section.tsx'), 'LockSection')
const LockedScreen = deferred(() => import('./locked-screen.tsx'), 'LockedScreen')
/**
 * Inviting and the lock: the bar's Invite, the invitation at the centre of an empty table, locking in the settings
 * sheet and the locked room's screen.
 */
export const feature = defineFeature({
  id: 'access',
  header: [{ slot: 'invite', order: 10, Item: InviteButton }],
  center: InviteCenter,
  // Alone: every other seat has left the table (`gone`, kept in the list for a while).
  centerShown: ({ view }) =>
    view !== null &&
    view.seats.every((seat) => seat.index === view.self || seat.presence === 'gone'),
  settings: { title: msg`Lock`, order: 5, Section: LockSection },
  screens: { locked: LockedScreen },
})
