import { useLingui } from '@lingui/react/macro'
import { useRoomContext } from '../../shell/room-context.tsx'
import { StatusCard } from '../../shell/status.tsx'

/** The plain room's answer to an address that changed hands, until v9-room-address draws its screen. */
export function ChangedHandsScreen() {
  const { t } = useLingui()
  const { room } = useRoomContext()
  return (
    <StatusCard title={t`This address leads to a different room now`}>
      <p>{t`This address now leads to a different room than the one you remember.`}</p>
      {/* oxlint-disable-next-line basalt/primitive-bypass -- plain control until v9-room-address replaces it; the end-to-end suite selects it by test id */}
      <button type="button" data-testid="accept-new-room" onClick={room.acceptNewRoom}>
        {t`Join the room at this address`}
      </button>
    </StatusCard>
  )
}
