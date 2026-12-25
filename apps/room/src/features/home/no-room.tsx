import { useLingui } from '@lingui/react/macro'
import { Link } from '@tanstack/react-router'
import { Alert } from 'basalt-ui/ui/alert'
import { Button } from 'basalt-ui/ui/button'
import { MapPinned } from 'lucide-react'
import { useAppEnv } from '../../app-env.tsx'
import { StatusCard } from '../../shell/status-screens.tsx'
import { isName } from '../address/name.ts'
import { forgetAddress } from './created.ts'
import { useCreateRoom } from './use-create-room.ts'

/**
 * An address no room holds (docs/v9/ARCHITECTURE.md, Client): said, with a room to make. An address that is a name gets
 * the room under it; any other one a room under a drawn number. `onMade` hears of a room made at this very address,
 * which the page stands at already.
 */
export function NoRoom(props: {
  readonly slug: string
  readonly level?: 1 | 2
  readonly onMade: () => void
}) {
  const env = useAppEnv()
  const { t } = useLingui()
  const { slug: free } = props
  const { create, creating, failure } = useCreateRoom()
  const bookable = isName(free) ? free : undefined

  const make = async () => {
    // What this device remembers of an earlier room here would read the new one as a stranger's.
    forgetAddress(env, free)
    if ((await create(bookable)) === free) props.onMade()
  }

  return (
    <StatusCard
      icon={MapPinned}
      title={t`No room here`}
      level={props.level ?? 2}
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
            : failure.reason === 'limited'
              ? t`Too many tries just now, so wait a few minutes and try again.`
              : t`The room could not be created. Check your connection and try again.`}
        </Alert>
      )}
    </StatusCard>
  )
}
