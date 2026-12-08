import { useLingui } from '@lingui/react/macro'
import { useEffect, useRef } from 'react'
import { useRoomContext } from '../../shell/room-context.tsx'

/**
 * Offers the summary at the moment the last queued topic is taken, once a topic has been decided. A room that arrives
 * with an empty queue, and one that never had a queue, say nothing: the summary is in the Topics panel for them.
 */
export function SummaryOffer() {
  const { t } = useLingui()
  const { view, showNotice } = useRoomContext()
  const before = useRef<number | null>(null)
  const line = t`No topic is waiting. The summary is in the Topics panel.`
  const queued = view?.topics.filter((topic) => topic.state === 'queued').length ?? null
  const decided = view?.topics.some((topic) => topic.final !== null) ?? false
  useEffect(() => {
    if (queued === null) return
    if (before.current !== null && before.current > 0 && queued === 0 && decided) showNotice(line)
    before.current = queued
  }, [queued, decided, line, showNotice])
  return null
}
