import { useLingui } from '@lingui/react/macro'
import { useEffect, useRef } from 'react'
import { useRoomContext } from '../../shell/room-context.tsx'

/**
 * Ends a queue: once the last topic this seat saw waiting is estimated and left, the room says so and offers the
 * summary. The topic Next topic makes for a room without a queue has no title and never counts, so such a room hears
 * nothing; nor does one that skipped a topic, for not all of them are estimated.
 */
export function SummaryOffer() {
  const { t } = useLingui()
  const { view, showNotice, openPanel } = useRoomContext()
  // The queued topics with a title this seat has seen since the last time a queue ended.
  const waited = useRef(new Set<string>())
  const line = t`All topics estimated`
  const label = t`Open summary`
  const topics = view?.topics
  useEffect(() => {
    if (topics === undefined) return
    const seen = waited.current
    for (const topic of topics)
      if (topic.state === 'queued' && topic.title !== null) seen.add(topic.id)
    const queue = topics.filter((topic) => seen.has(topic.id))
    if (queue.length === 0 || queue.some(({ state }) => state === 'queued' || state === 'active'))
      return
    seen.clear()
    if (queue.every((topic) => topic.final !== null))
      showNotice(line, { label, run: () => openPanel('topics') })
  }, [topics, line, label, showNotice, openPanel])
  return null
}
