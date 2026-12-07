/**
 * The result as one card of basalt-ui. Under its title stand the round and how long it took. Its body is a picture of
 * the votes over who cast them: a small distribution on the deck's scale, so a card nobody played is a gap, each bar
 * in the colour of its row, then one row per played card, low to high (a bar that marks the people who should talk
 * or a card on offer, the card with its count, the names beside it, wrapped where a group is large). Its foot is one
 * line: the average, then who should talk or what the room decided. Before the reveal the card is small: who has a
 * card on the table. On a narrow box it is the table alone, a line a row, with that line in words under it.
 */
import { useMemo, useState, type AnimationEvent } from 'react'
import type { BoxSlot } from 'basalt-ui'
import { DataPanel, type FrameFooter } from 'basalt-ui/cards'
import { Bars } from 'basalt-ui/charts'
import { DELAY, type Vars } from './motion.ts'
import type { PanelProps } from './result.ts'
import {
  VotersTable,
  markOf,
  toneOf,
  useFormats,
  useVoters,
  votersHeight,
  type Tone,
} from './voters.tsx'
import styles from './panel.module.css'

type Bar = {
  readonly label: string
  readonly votes: number
  readonly tone: Tone
  /** The tone in words, for a reader. */
  readonly mark: string | undefined
}

/** A bar nobody should look at twice is drawn in the quiet grey of its row's bar; the kit paints the ones that answer. */
const INK = { light: 'var(--quiet)', dark: 'var(--quiet)' }
const PAINT = { talk: 'warn', offer: 'accent' } as const

/** The height of the chart over the table, and of its box with the room under it. */
const CHART = { plot: 72, box: 88 }

type Drawn = {
  readonly bars: readonly Bar[]
  /** The tallest bar the whole result will hold. */
  readonly most: number
  readonly label: string
  readonly votes: string
}

/**
 * The distribution on the deck's scale. While it waits for the reveal (`idle`) its ticks are blank: no value of the
 * deck stands in the page outside the hand before the reveal (the room's privacy check).
 */
function Distribution({ bars, most, label, votes, idle }: Drawn & { readonly idle: boolean }) {
  return (
    <Bars
      label={label}
      height={CHART.plot}
      data={bars}
      x={{ value: (bar) => bar.label, tickFormat: (tick) => (idle ? '' : String(tick)) }}
      y={{ domain: [0, most] }}
      axes="x"
      series={[
        {
          mark: 'bar',
          key: 'votes',
          label: votes,
          color: INK,
          // A card nobody played is a gap on the scale, not a bar of no height.
          y: (bar) => (bar.votes > 0 ? bar.votes : null),
          paint: (bar) =>
            bar.tone === 'none' || bar.mark === undefined
              ? undefined
              : { tone: PAINT[bar.tone], label: bar.mark },
        },
      ]}
      tooltip={false}
    />
  )
}

type Voters = Parameters<typeof VotersTable>[0]['table']

/**
 * The card's body, made outside the panel so no component is declared while it renders: the chart over the table.
 * The chart is there from the start, on the deck's scale with no bar and out of sight, so the reveal only fills it:
 * drawing a chart anew would cost the reveal a frame.
 */
const bodyOf =
  (
    drawn: Drawn,
    table: Voters,
    state: 'idle' | 'shown' | 'arriving',
    /** The chart has risen into its place. */
    onArrived: (event: AnimationEvent) => void,
  ): BoxSlot =>
  () => (
    <div className={styles.stack}>
      <div
        className={
          state === 'idle' ? styles.chartIdle : state === 'arriving' ? styles.chartIn : styles.chart
        }
        style={{ '--d': DELAY.chart } as Vars}
        inert={state === 'idle'}
        onAnimationEnd={onArrived}
      >
        <Distribution {...drawn} idle={state === 'idle'} />
      </div>
      <VotersTable table={table} />
    </div>
  )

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
  const { number } = useFormats(messages.locale)
  const table = useVoters({ result, messages, decided, compact: place === 'under', delayOf })
  // The round whose chart has risen while its reveal played: the card's foot waits for it.
  const [arrived, setArrived] = useState<string | null>(null)
  // The scale is the deck, so a card nobody played is a gap a person sees; a card without a number is drawn only
  // when someone played it.
  const bars: readonly Bar[] = useMemo(() => {
    const played = new Map(result.groups.map((group) => [group.label, group]))
    const labels = [
      ...result.deck.map((card) => card.label),
      ...result.groups.filter((group) => !group.numbered).map((group) => group.label),
    ]
    return labels.map((label) => {
      const group = played.get(label)
      return {
        label,
        votes: group?.count ?? 0,
        tone: group === undefined ? 'none' : toneOf(group, decided),
        mark:
          group === undefined || words === undefined ? undefined : markOf(group, decided, words),
      }
    })
  }, [result, decided, words])
  // A host that sends no words for a panel gets table.tsx's plain tallies, and never loads this module.
  if (words === undefined) return null

  const full = result.revealed
  // A round that agreed has one bar and one row, and the felt says the rest: no chart, no foot.
  const split = full && result.groups.length > 1
  // What the room decided, in words, once it has. The orange bars of a split's two ends say who differs; the owner
  // took the line that named them out (docs/v9/evidence/table-pick.md).
  const line = split && decided !== null ? messages.decided(decided) : undefined
  if (place === 'under')
    return (
      <div className={styles.column}>
        <VotersTable table={table} />
        {line === undefined ? null : (
          <p
            className={delayOf === null ? styles.foot : styles.footIn}
            style={{ '--d': DELAY.outcome } as Vars}
          >
            {line}
          </p>
        )}
      </div>
    )

  const charted = split
  const drawn: Drawn = {
    bars,
    most: Math.max(1, ...result.groups.map((group) => group.count)),
    label: words.votesPerCard,
    votes: words.votes,
  }
  // The foot, one line: the average, then the line in words. The cards on offer stand on the buttons under the
  // table. While the reveal plays it arrives with the outcome on the felt, once the chart stands: no line names a
  // card before it has turned.
  const average =
    split && result.average !== null ? messages.average(number.format(result.average)) : undefined
  const held = charted && delayOf !== null && arrived !== result.key
  const footer: FrameFooter | undefined =
    held || average === undefined
      ? undefined
      : { line: line === undefined ? average : [average, line] }
  const onArrived = (event: AnimationEvent) => {
    if (event.target === event.currentTarget) setArrived(result.key)
  }
  return (
    <div className={styles.column}>
      <div>
        <DataPanel
          title={full ? words.title : words.votes}
          subtitle={elapsed === null ? messages.round(roundNo) : [messages.round(roundNo), elapsed]}
          footer={footer}
          bodySize={{ height: (charted ? CHART.box : 0) + votersHeight(result) }}
          body={bodyOf(
            drawn,
            table,
            !charted ? 'idle' : delayOf === null ? 'shown' : 'arriving',
            onArrived,
          )}
        />
      </div>
    </div>
  )
}
