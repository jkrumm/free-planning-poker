import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { StatusCard } from '../../shell/status.tsx'
import { isName } from '../address/name.ts'
import { useCreateRoom } from './use-create-room.ts'

/**
 * A link to an address no room holds (docs/v9/ARCHITECTURE.md, Client): said, with a room to make. An address that is
 * a name gets the room under it; any other one a room under a drawn number.
 */
export function NoRoomScreen() {
  const env = useAppEnv()
  const { t } = useLingui()
  const { slug: free, room } = useRoomContext()
  const { create, creating, failure } = useCreateRoom()
  const bookable = isName(free) ? free : undefined

  const make = async () => {
    // What this device remembers of an earlier room here would read the new one as a stranger's.
    env.store.recent.remove(free)
    env.store.seat.clear(free)
    // Another address opens a client of its own; the one asked for is still this one's to join.
    if ((await create(bookable)) === free) room.rejoin()
  }

  return (
    <StatusCard
      title={t`No room here`}
      action={
        <>
          <Button
            variant="primary"
            data-testid="no-room-create"
            disabled={creating}
            focusableWhenDisabled
            onClick={() => void make()}
          >
            {bookable === undefined ? t`Start a new room` : t`Create the room ${free}`}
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
      <p>{t`There is no room at /room/${free}.`}</p>
      {failure === null ? null : (
        <Alert tone="warn" data-testid="create-failed" data-reason={failure.reason}>
          {failure.reason === 'taken'
            ? t`That name is taken. Try another.`
            : t`The room could not be created. Check your connection and try again.`}
        </Alert>
      )}
    </StatusCard>
  )
}
