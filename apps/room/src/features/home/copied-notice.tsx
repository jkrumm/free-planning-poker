import { useLingui } from '@lingui/react/macro'
import { useEffect } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { takeCopied } from './created.ts'

/**
 * Says in a new room that its invite link is on the clipboard (docs/v9/UX.md, Flows: first visit). Where the browser
 * refused the copy there is nothing to say: the empty table shows the link with its copy button.
 */
export function CopiedNotice() {
  const env = useAppEnv()
  const { t } = useLingui()
  const { slug, state, showNotice } = useRoomContext()
  const message = t`Invite link copied.`
  const live = state.status === 'live'
  useEffect(() => {
    if (live && takeCopied(env, slug)) showNotice(message)
  }, [env, slug, live, message, showNotice])
  return null
}
