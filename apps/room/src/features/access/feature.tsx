import { msg } from '@lingui/core/macro'
import { currentRound } from '@fpp/room-core/view'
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
  // Alone: every other seat has left the table (`gone`, kept in the list for a while). Once the round is revealed the
  // cards gather to the centre, so the invitation gives way to them; the next step stays in the dock and the centre.
  centerShown: ({ view }) =>
    view !== null &&
    currentRound(view).state !== 'revealed' &&
    view.seats.every((seat) => seat.index === view.self || seat.presence === 'gone'),
  settings: [{ group: 'room', order: 3, fold: true, title: msg`Lock`, Section: LockSection }],
  screens: { locked: LockedScreen },
})
