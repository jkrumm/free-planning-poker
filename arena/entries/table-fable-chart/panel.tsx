/**
 * The result as a distribution. The bar chart is the centre: one bar per card of the deck, low to high, so a card
 * nobody played is a gap; the cards the room is offered are lit, and a press on a bar decides on its card. Its figure is the card
 * the room is offered, its strip the spread and the agreement; under it a table says per played card who voted it.
 * On a narrow box the chart stands first, the table under it.
 */
import { useMemo } from 'react'
import type { BoxSlot } from 'basalt-ui'
import { DataPanel } from 'basalt-ui/cards'
import { Bars, ChartCard, useChartFocus, type ChartFocus } from 'basalt-ui/charts'
import type { ResultMessages } from '@fpp/table/contract'
import { spreadOf, type Group, type PanelProps } from './result.ts'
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

type Bar = {
  readonly label: string
  readonly votes: number
  /** The people who played the card; none for a card of the deck nobody played. */
  readonly group: Group | null
}

/** The bars are drawn in ink; the kit lights the one that answers. */
const INK = { light: 'var(--basalt-ink-muted)', dark: 'var(--basalt-ink-muted)' }

type Drawn = {
  readonly bars: readonly Bar[]
  /** The tallest bar the whole result will hold, so the scale stands while the bars arrive. */
  readonly most: number
  readonly focus: ChartFocus<Bar>
  readonly words: ResultMessages
  readonly number: { readonly format: (value: number) => string }
  /** A press on a bar decides on its card, while the room has not decided. */
  readonly onDecide: ((bar: Bar) => void) | null
  /** While the reveal plays: when a card's bar grows, in ms after it mounts. */
  readonly delayOf: ((label: string) => number | undefined) | null
  /** One group only: its bar is the answer. */
  readonly single: boolean
}

function Distribution({
  bars,
  most,
  focus,
  words,
  number,
  onDecide,
  delayOf,
  single,
  height,
}: Drawn & { readonly height: number | 'fill' }) {
  return (
    <Bars
      label={words.votesPerCard}
      height={height}
      data={bars}
      x={{ value: (bar) => bar.label }}
      y={{ domain: [0, most] }}
      axes="x"
      series={[
        {
          mark: 'bar',
          key: 'votes',
          label: words.votes,
          color: INK,
          y: (bar) => bar.votes,
          values: (votes) => (votes > 0 ? number.format(votes) : ''),
          highlight: (bar) => bar.group !== null && (bar.group.suggested || single),
          enterDelay:
            delayOf === null
              ? undefined
              : (bar) => (bar.group === null ? undefined : delayOf(bar.label)),
        },
      ]}
      focus={focus}
      tooltip={false}
      selection={
        onDecide === null
          ? undefined
          : { selected: null, onSelect: (bar) => bar !== null && onDecide(bar) }
      }
    />
  )
}

/** The chart card's slot, made outside the panel so no component is declared while it renders. */
const distributionIn =
  (drawn: Drawn): BoxSlot =>
  (box) => <Distribution {...drawn} height={box.height} />

export function ResultPanel(props: PanelProps) {
  const { result, messages, place, size, decided, delayOf, onDecide } = props
  const words = messages.result
  const { list, either, percent, number } = useFormats(messages.locale)
  // The scale is the deck, so a card nobody played is a gap a person sees; a card without a number is drawn only
  // when someone played it. While the reveal plays each bar grows as the wave reaches its group.
  const bars: readonly Bar[] = useMemo(() => {
    const played = new Map(result.groups.map((group) => [group.label, group]))
    const labels = [
      ...result.deck.map((card) => card.label),
      ...result.groups.filter((group) => !group.numbered).map((group) => group.label),
    ]
    return labels.map((label) => {
      const group = played.get(label) ?? null
      return { label, votes: group?.count ?? 0, group }
    })
  }, [result])
  const focus = useChartFocus(bars, {
    announce: (bar) => messages.tally({ label: bar.label, count: bar.votes }),
  })
  const table = useVoters({ result, messages, decided, compact: place === 'under', delayOf })
  if (words === undefined) return <Plain result={result} messages={messages} />

  const { top, figures, suggested, candidates } = result
  const full = result.revealed
  const spread = spreadOf(result, words)
  const decideOn = (bar: Bar) => {
    const card = result.deck.find((candidate) => candidate.label === bar.label)
    if (card !== undefined) onDecide(card)
  }
  const drawn: Drawn = {
    bars,
    most: Math.max(1, ...result.groups.map((group) => group.count)),
    focus,
    words,
    number,
    onDecide: decided === null ? decideOn : null,
    delayOf,
    single: result.groups.length === 1,
  }
  if (place === 'under')
    return (
      <div className={styles.column}>
        <div>
          <Distribution {...drawn} height={Math.max(96, size.h - 28)} />
        </div>
        <VotersTable table={table} />
      </div>
    )

  const median = result.median === null ? null : number.format(result.median)
  const average = result.average === null ? null : number.format(result.average)
  return (
    <div className={styles.column}>
      <div>
        <ChartCard
          title={words.distribution}
          subtitle={full ? leadOf({ result, messages, decided, list }) : undefined}
          figure={
            suggested !== null
              ? {
                  label: words.suggested,
                  value: full ? either.format(candidates.map((card) => card.label)) : null,
                  facts:
                    full && median !== null && average !== null
                      ? [messages.median(median), messages.average(average)]
                      : undefined,
                }
              : {
                  label: words.median,
                  value: full ? median : null,
                  facts: full && average !== null ? messages.average(average) : undefined,
                }
          }
          height="short"
          chart={distributionIn(drawn)}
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
        />
      </div>
      <div>
        <DataPanel
          title={words.whoVotedWhat}
          bodySize={{ height: votersHeight(result) }}
          body={votersIn(table)}
        />
      </div>
    </div>
  )
}
