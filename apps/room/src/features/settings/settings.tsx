import { DeviceSettings } from './device-settings.tsx'
import { ProfileSettings } from './profile-settings.tsx'
import { RoomSettings } from './room-settings.tsx'

/**
 * Three groups by who a change reaches: the room's settings reach every seat at once, the profile reaches the seat,
 * and the device's preferences stay on this device. The colour scheme and the language are sections of their own.
 */
export function Settings() {
  return (
    <div className="flex flex-col gap-6">
      <RoomSettings />
      <ProfileSettings />
      <DeviceSettings />
    </div>
  )
}
