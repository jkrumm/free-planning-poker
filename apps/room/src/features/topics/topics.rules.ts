/** The queue's rules as the panel needs them, as pure functions: what still fits and what one frame carries. */
import { LIMITS, type Topic, type TopicInput } from '@fpp/room-core/types'
import { openTopics, type CsvTopics } from '@fpp/room-core/view'

/**
 * The topics of one `topic.add`, in characters of their JSON. The room reads a frame of at most 16 KiB
 * (packages/room-core/src/runtime/limits.ts, `maxFrame`) and closes the socket on a longer one; the rest is the
 * frame's envelope.
 */
const BATCH_MAX = 15_000

/** How many more topics the queue takes: queued and active ones count against it. */
export const placesLeft = (topics: readonly Topic[]): number =>
  Math.max(0, LIMITS.openTopics - openTopics({ topics }))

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

/** Sends the batches in turn: the queue keeps the list's order, and a refusal stops the rest. */
export async function sendInTurn(
  cut: readonly (readonly TopicInput[])[],
  send: (batch: readonly TopicInput[]) => Promise<{ readonly ok: boolean }>,
): Promise<{ added: number; failed: boolean }> {
  let added = 0
  for (const batch of cut) {
    if (!(await send(batch)).ok) return { added, failed: true }
    added += batch.length
  }
  return { added, failed: false }
}

/**
 * What a read file shows once a send of `sent` is over: what did not go after a refusal, so adding again sends the
 * rest, else nothing. A file chosen while that send ran is another list and stays whole.
 */
export const afterSend = <Read extends CsvTopics | { readonly ok: false }>(
  current: Read | null,
  sent: readonly TopicInput[],
  { added, failed }: { readonly added: number; readonly failed: boolean },
): Read | { readonly ok: true; readonly topics: readonly TopicInput[] } | null => {
  if (current === null || !current.ok || current.topics !== sent) return current
  return failed ? { ...current, topics: sent.slice(added) } : null
}
