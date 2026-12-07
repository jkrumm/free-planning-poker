import { track } from '@fpp/telemetry/browser'
import { UMAMI_EVENT } from '@fpp/telemetry/umami'
import { useLingui } from '@lingui/react/macro'
import { useState } from 'react'
import { useAppEnv } from '../../app-env.tsx'
import { useRoomContext } from '../../shell/room-context.tsx'
import { getSummaryText } from './summary-api.ts'

export type ExportOutcome = 'copied' | 'downloaded' | 'failed' | null

/** The day of a timestamp as `YYYY-MM-DD`, in UTC: a file name, not something a person reads. */
const dayOf = (at: number) => new Date(at).toISOString().slice(0, 10)

/**
 * The two ways out of the summary: the Markdown on the clipboard and the CSV as a file named after the room's address
 * and the day. Each asks the route for its own format with the seat's secret in the header, and sends Umami's
 * `summary_exported` once, with the format and nothing else (docs/v9/ARCHITECTURE.md, Measurement).
 */
export function useExport() {
  const env = useAppEnv()
  const { t } = useLingui()
  const { slug, view, announce } = useRoomContext()
  const [outcome, setOutcome] = useState<ExportOutcome>(null)
  const [busy, setBusy] = useState(false)
  const room = view?.room.slug ?? null

  const finish = (next: Exclude<ExportOutcome, null>, line: string) => {
    setOutcome(next)
    announce(line)
    setBusy(false)
  }

  const copy = async () => {
    if (room === null || busy) return
    setBusy(true)
    const result = await getSummaryText(env, { opened: slug, slug: room }, 'markdown')
    if (!result.ok || !(await env.copy(result.body)))
      return finish('failed', t`The summary could not be copied. Try again.`)
    track(UMAMI_EVENT.summaryExported, { activity: 'poker', format: 'copy' })
    finish('copied', t`Summary copied as Markdown.`)
  }

  const download = async () => {
    if (room === null || busy) return
    setBusy(true)
    const result = await getSummaryText(env, { opened: slug, slug: room }, 'csv')
    if (!result.ok) return finish('failed', t`The summary could not be exported. Try again.`)
    env.download({
      name: `${room}-${dayOf(env.ports.timers.now())}.csv`,
      type: 'text/csv;charset=utf-8',
      text: result.body,
    })
    track(UMAMI_EVENT.summaryExported, { activity: 'poker', format: 'download' })
    finish('downloaded', t`Summary exported as CSV.`)
  }

  return { outcome, busy, copy, download }
}
