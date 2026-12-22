import type { TopicInput } from '@fpp/room-core/types'
import { topicsFromCsv, type CsvTopics } from '@fpp/room-core/view'
import { useState } from 'react'
import { afterSend } from './topics.rules.ts'
import type { Added } from './use-add-topics.ts'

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
  const settle = (sent: readonly TopicInput[], added: Added) =>
    setRead((current) => afterSend(current, sent, added))
  return { read, choose, refuse, settle, clear: () => setRead(null) }
}

export type CsvFile = ReturnType<typeof useCsvFile>
