/**
 * The result as a data table. One card of basalt-ui: under its title stands who voted lowest and highest, its strip
 * holds the spread and the agreement, its body one row per played card, low to high: the card with its count, under
 * it its share and its mark (lowest, highest, suggested), and the names beside it, wrapped where a group is large.
 * Its foot holds the median and the average. On a narrow box it is the table alone.
 */
import { DataPanel } from 'basalt-ui/cards'
import { spreadOf, type PanelProps } from './result.ts'
import {
  Plain,
  VotersTable,
  leadOf,
  useFormats,
  useVoters,
  votersHeight,
  votersIn,
} from './voters.tsx'
import styles from './panel.module.css'

export function ResultPanel({ result, messages, place, decided, shown, settled }: PanelProps) {
  const words = messages.result
  const { list, percent, number } = useFormats(messages.locale)
  const table = useVoters({ result, messages, shown })
  if (words === undefined) return <Plain result={result} messages={messages} />
  if (place === 'under')
    return (
      <div className={styles.column}>
        <VotersTable table={table} />
      </div>
    )

  const full = result.revealed && settled
  const spread = spreadOf(result, words)
  const { top, figures } = result
  return (
    <div className={styles.column}>
      <div>
        <DataPanel
          title={words.title}
          subtitle={full ? leadOf({ result, messages, decided, list }) : undefined}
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
          ]}
          footer={[
            {
              label: words.median,
              value: full && result.median !== null ? number.format(result.median) : null,
            },
            {
              label: words.average,
              value: full && result.average !== null ? number.format(result.average) : null,
            },
          ]}
          bodySize={{ height: votersHeight(result) }}
          body={votersIn(table)}
        />
      </div>
    </div>
  )
}
