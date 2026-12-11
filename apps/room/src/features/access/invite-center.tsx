import { useLingui } from '@lingui/react/macro'
import { Card } from 'basalt-ui/ui/card'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { Invitation } from './invitation.tsx'
import { inviteLink } from './link.ts'

/** The invitation at the centre of the table, while a person sits there alone. */
export function InviteCenter() {
  const env = useAppEnv()
  const { t } = useLingui()
  const { view } = useRoomContext()
  if (view === null) return null
  const { slug, code } = view.room
  return (
    <div data-testid="invite-center" className="mx-auto flex w-full max-w-md flex-col gap-3 p-2">
      <p className="font-semibold">{t`Invite your team`}</p>
      {/* On the felt the words take the table's chalk: a muted ink is lost on the green. */}
      <p>{t`Whoever opens this link takes a seat at your table.`}</p>
      {/* The link field is read-only, so it has no ground of its own: on the felt the words sit on a card. */}
      <Card edge="compact">
        <Invitation link={inviteLink(env.origin, slug, code)} code={code} />
      </Card>
    </div>
  )
}
