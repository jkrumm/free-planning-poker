import { useLingui } from '@lingui/react/macro'
import { Button } from 'basalt-ui/ui/button'
import { cn } from 'basalt-ui/core/cn'
import { Popover, PopoverContent, PopoverTrigger } from 'basalt-ui/ui/popover'
import { RichTooltip } from 'basalt-ui/ui/tooltip'
import { Check, Share2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { deferred } from '../../shell/deferred.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { OPEN_STATUSES } from '../../shell/status.tsx'
import { Invitation, inviteCopied } from './invitation.tsx'
import { inviteLink } from './link.ts'

/** How long the button's icon says that the link was copied. */
const COPIED_MS = 1_500

/** The encoder comes with the panel's first opening. */
const InviteQr = deferred(() => import('./invite-qr.tsx'), 'InviteQr', { ahead: false })

/** The share sign, which turns into a check while the copy is fresh. Both lie in one place, so nothing moves. */
function InviteIcon(props: { readonly copied: boolean }) {
  const { copied } = props
  const drawn = 'col-start-1 row-start-1 size-icon transition duration-fast ease-standard'
  return (
    <span className="grid" data-testid="invite-icon" data-copied={copied}>
      <Share2 aria-hidden className={cn(drawn, copied && 'scale-50 opacity-0')} />
      <Check aria-hidden className={cn(drawn, !copied && 'scale-50 opacity-0')} />
    </span>
  )
}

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
  const [copied, setCopied] = useState(false)
  const { timers } = env.ports
  useEffect(() => {
    if (!copied) return
    const handle = timers.setTimeout(() => setCopied(false), COPIED_MS)
    return () => timers.clearTimeout(handle)
  }, [copied, timers])
  if (view === null || !OPEN_STATUSES.has(state.status)) return null
  const { slug, code } = view.room
  const link = inviteLink(env.origin, slug, code)
  const copy = async () => {
    const done = await env.copy(link)
    setOutcome(done ? 'copied' : 'failed')
    if (!done) return
    setCopied(true)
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
          <InviteIcon copied={copied} />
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
            {/* The code's height and its line, held while it loads. */}
            <div className="min-h-47">
              <InviteQr link={link} />
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </RichTooltip>
  )
}
