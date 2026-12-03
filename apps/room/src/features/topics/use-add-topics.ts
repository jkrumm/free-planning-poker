import type { TopicInput } from '@fpp/room-core/types'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useState } from 'react'
import { useRoomContext } from '../../shell/room-context.tsx'
import { batches, placesLeft } from './topics.rules.ts'

export type Added = {
  /** How many of the list's first topics the room took. */
  readonly added: number
  /** Whether a send failed; the topics after `added` that fit are still the person's to send. */
  readonly failed: boolean
}

/** What the last addition left to say: topics beyond the queue's places, or a send that did not go. */
export type Outcome = { readonly overflow: number; readonly failed: boolean } | null

/** Adds a list to the queue as far as it fits, and remembers what did not go. */
export function useAddTopics() {
  const { t } = useLingui()
  const { view, room, announce } = useRoomContext()
  const [outcome, setOutcome] = useState<Outcome>(null)
  const [sending, setSending] = useState(false)
  const places = view === null ? 0 : placesLeft(view.topics)

  const add = async (topics: readonly TopicInput[]): Promise<Added> => {
    const fitting = topics.slice(0, places)
    const overflow = topics.length - fitting.length
    setSending(true)
    setOutcome(null)
    let added = 0
    let failed = false
    for (const batch of batches(fitting)) {
      // In turn: the queue keeps the list's order, and a refusal stops the rest.
      const result = await room.send({ type: 'topic.add', payload: { topics: batch } })
      if (!result.ok) {
        failed = true
        break
      }
      added += batch.length
    }
    setSending(false)
    setOutcome(failed || overflow > 0 ? { overflow, failed } : null)
    if (added > 0) announce(plural(added, { one: '# topic added', other: '# topics added' }))
    return { added, failed }
  }

  const problem =
    outcome === null
      ? null
      : outcome.failed
        ? t`The topics could not all be added. Try again.`
        : plural(outcome.overflow, {
            one: '# topic did not fit: the queue is full.',
            other: '# topics did not fit: the queue is full.',
          })

  return { add, places, sending, outcome, problem }
}

export type AddTopics = ReturnType<typeof useAddTopics>
