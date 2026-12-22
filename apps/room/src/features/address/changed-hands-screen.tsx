import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import { useFormat } from 'basalt-ui'
import { Button } from 'basalt-ui/ui/button'
import { Shuffle } from 'lucide-react'
import { useRoomContext } from '../../shell/room-context.tsx'
import { StatusCard } from '../../shell/status-screens.tsx'

/**
 * Before anyone is seated: the address now leads to a different room than the one this device visited
 * (docs/v9/UX.md, Coming back). Two ways on: that room, as a new one, or the list of rooms.
 */
export function ChangedHandsScreen() {
  const { t } = useLingui()
  const format = useFormat()
  const { state, room } = useRoomContext()
  const { changedHands } = state
  const date = changedHands === null ? null : format.date(changedHands.remembered)
  return (
    <StatusCard
      icon={Shuffle}
      title={t`This address leads to a different room now`}
      action={
        <>
          <Button variant="primary" data-testid="accept-new-room" onClick={room.acceptNewRoom}>
            {t`Open the new room`}
          </Button>
          <Button
            variant="secondary"
            nativeButton={false}
            render={<Link to="/room" data-testid="to-rooms" />}
          >
            {t`Go to your rooms`}
          </Button>
        </>
      }
    >
      <p>
        {date === null
          ? t`This address now leads to a different room than the one you remember.`
          : t`The room you remember here was created on ${date}. This address now leads to a different one, which may belong to another team.`}
      </p>
    </StatusCard>
  )
}
