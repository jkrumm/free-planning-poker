import type { TopicInput } from '@fpp/room-core/types'
import { topicsFromCsv, type CsvTopics } from '@fpp/room-core/view'
import { useState } from 'react'

/** The largest export read: a few thousand issues with their descriptions. */
export const CSV_MAX_BYTES = 5 * 1024 * 1024

const CSV_NAME = /\.(csv|tsv)$/i

export type CsvProblem = 'type' | 'size' | 'unreadable'

export type CsvRead = CsvTopics | { readonly ok: false; readonly reason: CsvProblem }

/** The file a person chose or dropped, read in the browser: nothing of it leaves the page before they add it. */
export function useCsvFile() {
  const [read, setRead] = useState<CsvRead | null>(null)
  const refuse = (reason: CsvProblem) => setRead({ ok: false, reason })
  const choose = async (file: File | undefined) => {
    if (file === undefined) return
    if (!CSV_NAME.test(file.name)) return refuse('type')
    if (file.size > CSV_MAX_BYTES) return refuse('size')
    try {
      setRead(topicsFromCsv(await file.text()))
    } catch {
      refuse('unreadable')
    }
  }
  /**
   * Leaves out the first `count` topics of `sent`, once the room has taken them, so adding again sends the rest. A
   * file chosen while that send ran is another list and stays whole.
   */
  const taken = (sent: readonly TopicInput[], count: number) =>
    setRead((current) =>
      current?.ok === true && current.topics === sent
        ? { ok: true, topics: sent.slice(count) }
        : current,
    )
  /** Drops the preview of `sent` once the room has all of it; a file chosen meanwhile stays. */
  const done = (sent: readonly TopicInput[]) =>
    setRead((current) => (current?.ok === true && current.topics === sent ? null : current))
  return { read, choose, refuse, taken, done, clear: () => setRead(null) }
}

export type CsvFile = ReturnType<typeof useCsvFile>
