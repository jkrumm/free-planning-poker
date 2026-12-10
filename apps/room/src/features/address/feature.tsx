import { msg } from '@lingui/core/macro'
import { deferred } from '../../shell/deferred.tsx'
import { defineFeature } from '../../shell/feature.ts'
import { AddressSync } from './address-sync.tsx'

const AddressSection = deferred(() => import('./address-section.tsx'), 'AddressSection')
const ChangedHandsScreen = deferred(
  () => import('./changed-hands-screen.tsx'),
  'ChangedHandsScreen',
)
/**
 * Numbers and names: the "Room address" section of the settings sheet (booking a name, the display name), the address
 * bar kept on the room's primary address, and the screen of an address that changed hands.
 */
export const feature = defineFeature({
  id: 'address',
  settings: [
    { group: 'room', order: 4, fold: true, title: msg`Room address`, Section: AddressSection },
  ],
  screens: { 'changed-hands': ChangedHandsScreen },
  observer: AddressSync,
})
