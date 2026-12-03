import { useLingui } from '@lingui/react/macro'
import { useRoomContext } from '../../shell/room-context.tsx'
import { Booking } from './booking.tsx'
import { DisplayName } from './display-name.tsx'
import { isName } from './name.ts'

/**
 * "Room address" in the settings sheet (docs/v9/UX.md, The room): the number or the name the room is reached by,
 * booking a name or another one, and the display name.
 */
export function AddressSection() {
  const { t } = useLingui()
  const { view } = useRoomContext()
  if (view === null) return null
  const { slug, name } = view.room
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm font-medium break-all" data-testid="room-address">
        {isName(slug) ? t`Name: ${slug}` : t`Number: ${slug}`}
      </p>
      <Booking primary={slug} />
      <DisplayName current={name} />
    </div>
  )
}
