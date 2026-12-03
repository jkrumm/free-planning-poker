import { useLingui } from '@lingui/react/macro'
import { useRouter } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { useRoomContext } from '../../shell/room-context.tsx'

/**
 * Keeps the address bar on the room's primary address and says when it changes. An address that leads here by another
 * way (a number after a name was booked, a former name) is replaced with the primary one, with its fragment and query
 * kept and no entry added to the history. The seat stays: the shell keeps its client across this one change.
 */
export function AddressSync() {
  const { t } = useLingui()
  const router = useRouter()
  const { slug, view, showNotice } = useRoomContext()
  const primary = view?.room.slug
  const seen = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (primary === undefined) return
    const former = seen.current
    seen.current = primary
    if (former !== undefined && former !== primary)
      showNotice(t`The room's address is now ${primary}.`)
  }, [primary, showNotice, t])

  useEffect(() => {
    if (primary === undefined || primary === slug) return
    const { pathname, search, hash, state } = router.history.location
    // `/room/<address>` and what follows it.
    const path = pathname.split('/')
    if (path[2] === primary) return
    path[2] = primary
    router.history.replace(`${path.join('/')}${search}${hash}`, state)
  }, [primary, slug, router])

  return null
}
