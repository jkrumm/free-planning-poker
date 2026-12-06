/**
 * The result as a data table. One card of basalt-ui: under its title stand the round and how long it took, its strip
 * holds the spread, the agreement, the cards the room is offered (the card it decided on, once it has) and the
 * average, its body one row per played card, low to high (a bar that marks the people who should talk or a card on
 * offer, the card with its count and share, the names beside it, wrapped where a group is large, and the card's mark
 * in words), and its foot says who should talk. On a narrow box it is the table alone, a line a row.
 */
import { DataPanel } from 'basalt-ui/cards'
import { spreadOf, type PanelProps } from './result.ts'
import {
  Plain,
  VotersTable,
  talkOf,
  useFormats,
  useVoters,
  votersHeight,
  votersIn,
} from './voters.tsx'
import styles from './panel.module.css'

export function ResultPanel({
  result,
  messages,
  place,
  decided,
  roundNo,
  elapsed,
  delayOf,
}: PanelProps) {
  const words = messages.result
  const { list, either, percent, number } = useFormats(messages.locale)
  const table = useVoters({ result, messages, decided, compact: place === 'under', delayOf })
  if (words === undefined) return <Plain result={result} messages={messages} />
  if (place === 'under')
    return (
      <div className={styles.column}>
        <VotersTable table={table} />
      </div>
    )

  const full = result.revealed
  const spread = spreadOf(result, words)
  const { top, figures, candidates } = result
  const talk = full && decided === null ? talkOf({ result, words, list }) : undefined
  const median = full && result.median !== null ? number.format(result.median) : null
  const average = full && result.average !== null ? number.format(result.average) : null
  return (
    <div className={styles.column}>
      <div>
        <DataPanel
          title={words.title}
          subtitle={elapsed === null ? messages.round(roundNo) : [messages.round(roundNo), elapsed]}
          strip={[
            {
              label: words.spread,
              value: full ? spread.value : null,
              sub: full ? spread.sub : undefined,
            },
            {
              label: words.agreement,
              value: full ? percent.format(figures.agreement) : null,
              sub:
                !full || top === null
                  ? undefined
                  : words.agreementOn({ count: top.count, total: result.voters, label: top.label }),
            },
            decided === null
              ? {
                  label: words.suggested,
                  value:
                    !full || candidates.length === 0
                      ? null
                      : either.format(candidates.map((card) => card.label)),
                }
              : { label: words.decided, value: decided },
            {
              label: words.average,
              value: average,
              sub: median === null ? undefined : messages.median(median),
            },
          ]}
          footer={talk === undefined ? undefined : { line: talk }}
          bodySize={{ height: votersHeight(result) }}
          body={votersIn(table)}
        />
      </div>
    </div>
  )
}
