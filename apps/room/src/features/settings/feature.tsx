import { deferred } from '../../shell/deferred.tsx'
import { defineFeature } from '../../shell/feature.ts'

const room = () => import('./room-settings.tsx')
const device = () => import('./device-settings.tsx')
const RoomSettings = deferred(room, 'RoomSettings')
const RoomMoreSettings = deferred(room, 'RoomMoreSettings')
const ProfileSettings = deferred(() => import('./profile-settings.tsx'), 'ProfileSettings')
const DeviceSettings = deferred(device, 'DeviceSettings')
const DeviceMoreSettings = deferred(device, 'DeviceMoreSettings')

/**
 * The room's settings, the profile and this device's preferences, apart from the lock, the address, the colour scheme
 * and the language: in each group what is needed often as it opens, the rest behind the group's step.
 */
export const feature = defineFeature({
  id: 'settings',
  settings: [
    { group: 'room', order: 1, Section: RoomSettings },
    { group: 'room', order: 2, fold: true, Section: RoomMoreSettings },
    { group: 'you', order: 1, Section: ProfileSettings },
    { group: 'device', order: 1, Section: DeviceSettings },
    { group: 'device', order: 4, fold: true, Section: DeviceMoreSettings },
  ],
})
