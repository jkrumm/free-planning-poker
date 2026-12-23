/**
 * The result as one card of basalt-ui. Under its title stand the round and how long it took. Its body is a picture of
 * the votes over who cast them: a small distribution on the deck's scale, so a card nobody played is a gap, each bar
 * in the colour of its row, then one row per played card, low to high (a bar that marks the people who should talk
 * or a card on offer, the card with its count, the names beside it, wrapped where a group is large). Its foot is one
 * line: the average, then who should talk or what the room decided. Before the reveal the card is small: who has a
 * card on the table, and who has none yet. On a narrow box it is the table alone, a line a row, with that line in words under it.
 */
import { useMemo } from 'react'
import type { BoxSlot } from 'basalt-ui'
import { DataPanel, type FrameFooter, type HeadActions } from 'basalt-ui/cards'
import { Bars } from 'basalt-ui/charts'
import { Maximize2, Minimize2 } from 'lucide-react'
import { DELAY, OUTCOME_AT, type Vars } from './motion.ts'
import type { PanelProps } from './result.ts'
import {
  BAR,
  VotersTable,
  markOf,
  toneOf,
  useFormats,
  usePoked,
  useVoters,
  votersHeight,
  votersIn,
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

/** A bar nobody should look at twice is drawn in a quiet grey; the kit paints the ones that answer. */
const INK = { light: 'var(--quiet)', dark: 'var(--quiet)' }

/** The height of the chart over the table, and of its box with the room under it. */
const CHART = { plot: 72, box: 88 }
/** What the panel's padding takes off its width on the chart's two sides. */
const CHART_INSET = 24

type Drawn = {
  readonly bars: readonly Bar[]
  /** The tallest bar the whole result will hold. */
  readonly most: number
  readonly label: string
  readonly votes: string
  /**
   * The chart's width before the browser measures it: a server render (the landing page's still tables) would else
   * draw 640 wide and scale the axis labels down into the box.
   */
  readonly width: number
}

/**
 * The distribution on the deck's scale. While it waits for the reveal (`idle`) its ticks are blank: no value of the
 * deck stands in the page outside the hand before the reveal (the room's privacy check).
 */
function Distribution({
  bars,
  most,
  label,
  votes,
  width,
  idle,
}: Drawn & { readonly idle: boolean }) {
  return (
    <Bars
      label={label}
      // No sentence of the chart's own (min, max, last, in basalt-ui's words): the list under it says every vote.
      summary=""
      height={CHART.plot}
      initialSize={{ width }}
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
          // A vote is a person, so one block a vote; once any card passes eight, every bar turns solid.
          unit: 1,
          unitMax: 8,
          // A card nobody played is a gap on the scale, not a bar of no height.
          y: (bar) => (bar.votes > 0 ? bar.votes : null),
          paint: (bar) =>
            bar.tone === 'none' || bar.mark === undefined
              ? undefined
              : { tone: BAR[bar.tone], label: bar.mark },
        },
      ]}
      tooltip={false}
    />
  )
}

/**
 * The card's chart slot, made outside the panel so no component is declared while it renders. The chart is there from
 * the start, on the deck's scale with no bar and out of sight in a box of no height, so the reveal only fills it:
 * drawing a chart anew would cost the reveal a frame.
 */
const chartOf =
  (drawn: Drawn, state: 'idle' | 'shown' | 'arriving', delay: string): BoxSlot =>
  () => (
    <div
      className={
        state === 'idle' ? styles.chartIdle : state === 'arriving' ? styles.chartIn : styles.chart
      }
      style={{ '--d': delay } as Vars}
      inert={state === 'idle'}
    >
      <Distribution {...drawn} idle={state === 'idle'} />
    </div>
  )

export function ResultPanel({
  result,
  messages,
  place,
  size,
  decided,
  roundNo,
  elapsed,
  delayOf,
  expanded,
  onExpand,
  pokes,
  self,
  summary = false,
}: PanelProps) {
  const words = messages.result
  const { number } = useFormats(messages.locale)
  const players = usePoked(result, pokes)
  const poked = useMemo(
    () => (pokes === null ? null : { players, self, pokes }),
    [players, self, pokes],
  )
  const tables = useVoters({
    result,
    messages,
    decided,
    compact: place === 'under',
    delayOf,
    poked,
  })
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
  // After a second vote on the topic, what the round before ran from and to: a room sees that it moved.
  const before = result.before === null ? undefined : words.before?.(result.before)
  if (place === 'under') {
    // Where no felt shows the average, the answer leads: the people and the cards follow it. The card on the felt says
    // the decision; a sheet lies over the felt, so there the lead says it, also of a round of ? and breaks, which has no
    // average.
    const answer =
      summary && full
        ? [
            result.average === null ? undefined : messages.average(number.format(result.average)),
            decided === null ? undefined : messages.decided(decided),
          ].filter((fact) => fact !== undefined)
        : []
    const leads = answer.length > 0
    return (
      <div className={styles.column}>
        {leads ? (
          <p className={styles.lead} data-testid="result-summary">
            {answer.map((fact) => (
              <span key={fact}>{fact}</span>
            ))}
            {before === undefined ? null : <span>{before}</span>}
          </p>
        ) : null}
        <VotersTable tables={tables} />
        {before === undefined || leads ? null : (
          <p
            className={delayOf === null ? styles.foot : styles.footIn}
            style={{ '--d': DELAY.outcome } as Vars}
          >
            {before}
          </p>
        )}
      </div>
    )
  }

  const charted = split
  // No bar before its card: the chart comes as one, once every value it draws has shown a face.
  const faces = delayOf === null ? [] : result.groups.map((group) => delayOf(group.label) ?? 0)
  const drawn: Drawn = {
    bars,
    most: Math.max(1, ...result.groups.map((group) => group.count)),
    label: words.votesPerCard,
    votes: words.votes,
    width: size.w - CHART_INSET,
  }
  // The foot, one line: the average, then the round before. The cards on offer stand on the buttons under the table and
  // the decided one in the middle of the felt. While the reveal plays the foot arrives with the outcome on the felt, once
  // the chart stands: no line names a card before it has turned.
  const average =
    split && result.average !== null ? messages.average(number.format(result.average)) : undefined
  const facts = [average, before].filter((fact) => fact !== undefined)
  const footer: FrameFooter | undefined =
    facts[0] === undefined
      ? undefined
      : { line: facts.length === 1 ? facts[0] : [facts[0], ...facts.slice(1)] }
  // Only a revealed result is worth widening, and the icon's path holds a 21, which no page may hold before the reveal
  // (the room's privacy check).
  const { expand, collapse } = words
  const actions: HeadActions | undefined =
    !full || expand === undefined || collapse === undefined
      ? undefined
      : [
          {
            kind: 'toggle',
            id: 'expand',
            label: expanded ? collapse : expand,
            icon: expanded ? Minimize2 : Maximize2,
            // The table keeps this state, not a store: it ends with the round.
            handle: { key: 'result-expanded', useValue: () => [expanded, onExpand] },
          },
        ]
  return (
    <div className={styles.column}>
      <div>
        <DataPanel
          title={full ? words.title : words.votes}
          headingLevel={2}
          actions={actions}
          subtitle={elapsed === null ? messages.round(roundNo) : [messages.round(roundNo), elapsed]}
          footer={footer}
          footerEnterDelay={delayOf === null ? undefined : OUTCOME_AT}
          chart={{
            label: words.votesPerCard,
            height: charted ? CHART.box : 0,
            chart: chartOf(
              drawn,
              !charted ? 'idle' : delayOf === null ? 'shown' : 'arriving',
              DELAY.chart(faces),
            ),
          }}
          bodySize={{ height: votersHeight(result, words.missing !== undefined, players) }}
          body={votersIn(tables)}
        />
      </div>
    </div>
  )
}
