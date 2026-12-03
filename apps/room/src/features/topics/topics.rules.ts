/** The queue's rules as the panel needs them, as pure functions: what still fits and what one frame carries. */
import { LIMITS, type Topic, type TopicInput } from '@fpp/room-core/types'

/**
 * The topics of one `topic.add`, in characters of their JSON. The room reads a frame of at most 16 KiB
 * (packages/room-core/src/runtime/limits.ts, `maxFrame`) and closes the socket on a longer one; the rest is the
 * frame's envelope.
 */
const BATCH_MAX = 15_000

/** How many more topics the queue takes: queued and active ones count against it. */
export const placesLeft = (topics: readonly Topic[]): number =>
  Math.max(
    0,
    LIMITS.openTopics -
      topics.filter((topic) => topic.state === 'queued' || topic.state === 'active').length,
  )

/** A list cut into runs that each fit one frame, in order. A list that fits stays one command. */
export function batches(topics: readonly TopicInput[]): TopicInput[][] {
  const cut: TopicInput[][] = []
  let size = 0
  for (const topic of topics) {
    const length = JSON.stringify(topic).length + 1
    const last = cut.at(-1)
    if (last === undefined || size + length > BATCH_MAX) {
      cut.push([topic])
      size = length
    } else {
      last.push(topic)
      size += length
    }
  }
  return cut
}
