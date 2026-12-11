import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from 'basalt-ui/ui/popover'
import { RichTooltip } from 'basalt-ui/ui/tooltip'
import { Share2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { OPEN_STATUSES } from '../../shell/status.tsx'
import { Invitation, inviteCopied } from './invitation.tsx'
import { inviteLink } from './link.ts'

/**
 * The bar's Invite (docs/v9/UX.md, Inviting): one press copies the link at once, says so, and opens a small panel with
 * the invitation. Only a seat at the table has one to give.
 */
export function InviteButton() {
  const env = useAppEnv()
  const { t } = useLingui()
  const { view, state, announce, layout } = useRoomContext()
  const panel = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [outcome, setOutcome] = useState<'copied' | 'failed' | null>(null)
  if (view === null || !OPEN_STATUSES.has(state.status)) return null
  const { slug, code } = view.room
  const link = inviteLink(env.origin, slug, code)
  const copy = async () => {
    const copied = await env.copy(link)
    setOutcome(copied ? 'copied' : 'failed')
    if (!copied) return
    inviteCopied()
    announce(t`Invite link copied.`)
  }
  return (
    <RichTooltip title={t`Invite`} description={t`Copy the link to this room`}>
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) return
          setOutcome(null)
          // In the press itself: a browser lets a page write the clipboard only while a person's action runs.
          void copy()
        }}
      >
        {/* In a narrow room the word would push the room's name onto a second line: the button is its icon there. */}
        <PopoverTrigger
          render={
            layout === 'narrow' ? (
              <Button variant="primary" shape="icon" aria-label={t`Invite`} data-testid="invite" />
            ) : (
              <Button variant="primary" data-testid="invite" />
            )
          }
        >
          <Share2 aria-hidden className="size-icon" />
          {layout === 'narrow' ? null : t`Invite`}
        </PopoverTrigger>
        {/* The panel takes the focus itself: a focused field would scroll its link to the end. */}
        <PopoverContent aria-label={t`Invite`} align="end" className="w-80" initialFocus={panel}>
          <div ref={panel} tabIndex={-1} data-testid="invite-panel" className="flex flex-col gap-3">
            {outcome === null ? null : (
              <output data-testid="invite-outcome" data-outcome={outcome}>
                {outcome === 'copied'
                  ? t`Invite link copied.`
                  : t`Copying did not work. Select the link and copy it.`}
              </output>
            )}
            <Invitation link={link} code={code} />
          </div>
        </PopoverContent>
      </Popover>
    </RichTooltip>
  )
}
