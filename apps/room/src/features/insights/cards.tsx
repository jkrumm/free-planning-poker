import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useFormat } from 'basalt-ui'
import type { BoxSlot } from 'basalt-ui'
import { StatCell } from 'basalt-ui/cards'
import { Bars, ChartCard, Lines, Sparkline } from 'basalt-ui/charts'
import { Pressable } from 'basalt-ui/ui/button'
import { Card } from 'basalt-ui/ui/card'
import type { ReactNode } from 'react'
import tokens from '../../basalt.tokens.ts'
import { Fold } from '../../shell/fold.tsx'
import type { Figures, Session, Win } from './insights.rules.ts'

/** One figure on its own line of a card, with the mark the suite and the tests read. */
function Cell(
  props: { readonly children: ReactNode } & Readonly<Record<`data-${string}`, unknown>>,
) {
  const { children, ...marks } = props
  return (
    <div {...marks} className="px-4 py-3">
      {children}
    </div>
  )
}

/** One card of figures, a line between each. */
function Ruled(props: { readonly children: ReactNode }) {
  return (
    <Card flush fill={false}>
      <div className="flex flex-col divide-y divide-border">{props.children}</div>
    </Card>
  )
}

/**
 * The figures of the panel. As it opens: how the room agrees, how far apart its cards are, how long a round takes and
 * how many it played. Behind one step: the cards it settles on, its history and who took part.
 */
export function InsightCards(props: { readonly figures: Figures }) {
  const { t } = useLingui()
  const { figures } = props
  return (
    <>
      <Ruled>
        <Cell data-testid="insights-consensus" data-share={figures.consensusShare ?? ''}>
          <ConsensusCell figures={figures} />
        </Cell>
        <Cell data-testid="insights-spread" data-positions={figures.spread ?? ''}>
          <SpreadCell figures={figures} />
        </Cell>
        <Cell data-testid="insights-reveal" data-seconds={figures.secondsToReveal ?? ''}>
          <RevealCell figures={figures} />
        </Cell>
        <Cell data-testid="insights-rounds" data-count={figures.rounds}>
          <RoundsCell figures={figures} />
        </Cell>
      </Ruled>
      <Fold
        label={t`Cards, history and people`}
        trigger={
          <Pressable size="none" className="w-full rounded-ctrl" data-testid="insights-more" />
        }
      >
        <div data-testid="insights-wins" data-cards={figures.wins.length}>
          <WinsCard figures={figures} />
        </div>
        <div data-testid="insights-sessions">
          <SessionsCard figures={figures} />
        </div>
        <Ruled>
          <Cell data-testid="insights-votes" data-votes={figures.votes}>
            <VotesCell figures={figures} />
          </Cell>
          <Cell data-testid="insights-spectators" data-count={figures.spectators}>
            <SpectatorsCell figures={figures} />
          </Cell>
          <Cell>
            <TimeCell figures={figures} />
          </Cell>
        </Ruled>
      </Fold>
    </>
  )
}

/** The loading state: the first figure, empty. One cell keeps the sheet from scrolling while nothing in it can be focused. */
export function InsightSkeleton() {
  const { t } = useLingui()
  return (
    <Card flush>
      <Cell>
        <StatCell title={t`Rounds with consensus`} phase="loading" />
      </Cell>
    </Card>
  )
}

/** The sessions' values of one figure, with the day each stands for; a session without a measure has no point. */
function pointsOf(
  sessions: readonly Session[],
  read: (session: Session) => number | null,
  day: (session: Session) => string,
) {
  return sessions.flatMap((session) => {
    const value = read(session)
    return value === null ? [] : [{ value, label: day(session) }]
  })
}

/**
 * The chart of a card, as the box slot basalt-ui calls in a fixed box. Built at module scope: the slot is a render
 * function of the card, not a component of ours.
 */
const trendOfSessions =
  (spark: {
    readonly points: readonly { readonly value: number; readonly label: string }[]
    readonly sentence: string
    readonly format: (value: number) => string
  }): BoxSlot =>
  (box) => (
    <Sparkline
      points={spark.points}
      height={box.height}
      sentence={spark.sentence}
      format={spark.format}
    />
  )

// pad keeps the top point off the plot's edge: at a floor-0 domain a single session's dot is cut in half there.
const linesOf =
  (chart: {
    readonly label: string
    readonly name: string
    readonly summary: string
    readonly sessions: readonly Session[]
    readonly format: (value: number) => string
  }): BoxSlot =>
  (box) => (
    <Lines
      height={box.height}
      label={chart.label}
      summary={chart.summary}
      data={chart.sessions}
      x={{ value: (session) => session.date }}
      y={{ format: chart.format, domain: { floor: 0, pad: 0.1 } }}
      series={[
        {
          mark: 'line',
          key: 'rounds',
          label: chart.name,
          color: tokens.series.counts.estimates,
          y: (session) => session.rounds,
          getMarker: () => ({}),
        },
      ]}
    />
  )

const barsOf =
  (chart: {
    readonly label: string
    readonly name: string
    readonly summary: string
    readonly wins: readonly Win[]
  }): BoxSlot =>
  (box) => (
    <Bars
      height={box.height}
      label={chart.label}
      summary={chart.summary}
      data={chart.wins}
      x={{ value: (win) => win.label }}
      series={[
        {
          mark: 'bar',
          key: 'wins',
          label: chart.name,
          color: tokens.series.counts.estimates,
          y: (win) => win.count,
          values: true,
        },
      ]}
    />
  )

/** The first and the last day of the sessions, to say which stretch a sparkline covers. */
function useSpan(figures: Figures): { readonly from: string; readonly to: string } {
  const f = useFormat()
  const first = figures.sessions[0]
  const last = figures.sessions.at(-1)
  return {
    from: first === undefined ? '' : f.date(first.date, 'day'),
    to: last === undefined ? '' : f.date(last.date, 'day'),
  }
}

function RoundsCell(props: { readonly figures: Figures }) {
  const { t } = useLingui()
  const { figures } = props
  return (
    <StatCell
      title={t`Rounds`}
      info={t`One session is one day.`}
      value={figures.rounds}
      sub={plural(figures.sessions.length, { one: 'in # session', other: 'in # sessions' })}
    />
  )
}

function SessionsCard(props: { readonly figures: Figures }) {
  const { t } = useLingui()
  const f = useFormat()
  const { sessions } = props.figures
  const perSession = sessions.map(
    (session) => `${f.date(session.date, 'day')}: ${f.number(session.rounds)}`,
  )
  return (
    <ChartCard
      title={t`Rounds per session`}
      headingLevel={2}
      chart={linesOf({
        label: t`Rounds per session`,
        name: t`Rounds`,
        summary: f.list(perSession),
        sessions,
        format: (value) => f.number(value),
      })}
    />
  )
}

function ConsensusCell(props: { readonly figures: Figures }) {
  const { t } = useLingui()
  const f = useFormat()
  const { figures } = props
  const share = figures.consensusShare
  const points = pointsOf(
    figures.sessions,
    (s) => (s.consensusShare === null ? null : s.consensusShare * 100),
    (s) => f.date(s.date, 'day'),
  )
  const { from, to } = useSpan(figures)
  const value = share === null ? null : f.percent(share)
  const sentence = t`Share of rounds with consensus in each session, from ${from} to ${to}`
  return (
    <StatCell
      title={t`Rounds with consensus`}
      value={value}
      sub={t`Everyone played the same card`}
      chart={trendOfSessions({ points, sentence, format: (v) => f.percent(v / 100) })}
    />
  )
}

function SpreadCell(props: { readonly figures: Figures }) {
  const { t } = useLingui()
  const f = useFormat()
  const { figures } = props
  const points = pointsOf(
    figures.sessions,
    (s) => s.spread,
    (s) => f.date(s.date, 'day'),
  )
  const { from, to } = useSpan(figures)
  const sentence = t`Typical spread of the cards in each session, in deck positions, from ${from} to ${to}`
  return (
    <StatCell
      title={t`Typical spread`}
      value={
        figures.spread === null ? null : f.number(figures.spread, { maximumFractionDigits: 1 })
      }
      unit={plural(figures.spread ?? 0, { one: 'position', other: 'positions' })}
      sub={t`Lowest to highest card`}
      chart={trendOfSessions({
        points,
        sentence,
        format: (v) => f.number(v, { maximumFractionDigits: 1 }),
      })}
    />
  )
}

function RevealCell(props: { readonly figures: Figures }) {
  const { t } = useLingui()
  const f = useFormat()
  const { figures } = props
  const points = pointsOf(
    figures.sessions,
    (s) => s.secondsToReveal,
    (s) => f.date(s.date, 'day'),
  )
  const { from, to } = useSpan(figures)
  const sentence = t`Typical time from the start of a round to its reveal in each session, from ${from} to ${to}`
  return (
    <StatCell
      title={t`Time to reveal`}
      value={
        figures.secondsToReveal === null
          ? null
          : f.duration(figures.secondsToReveal * 1000, 'compact')
      }
      sub={t`Start of a round to reveal`}
      chart={trendOfSessions({ points, sentence, format: (v) => f.duration(v * 1000, 'compact') })}
    />
  )
}

function WinsCard(props: { readonly figures: Figures }) {
  const { t } = useLingui()
  const f = useFormat()
  const { wins } = props.figures
  const summary = f.list(
    wins.map((win) => {
      const { label, count } = win
      return plural(count, { one: `${label}: # topic`, other: `${label}: # topics` })
    }),
  )
  return (
    <ChartCard
      title={t`Final values per card`}
      headingLevel={2}
      subtitle={t`Final value per decided topic`}
      phase="ready"
      empty={
        wins.length === 0
          ? { cause: t`No topic has a final value yet. Set one and its card appears here.` }
          : null
      }
      chart={barsOf({
        label: t`Final values per card`,
        name: t`Topics`,
        summary,
        wins,
      })}
    />
  )
}

/** A figure per round, to one decimal; a dash where no round was played. */
const perRoundOf = (value: number | null, format: (value: number) => string) =>
  value === null ? null : format(value)

function VotesCell(props: { readonly figures: Figures }) {
  const { t } = useLingui()
  const f = useFormat()
  const value = perRoundOf(props.figures.votesPerRound, (v) =>
    f.number(v, { maximumFractionDigits: 1 }),
  )
  return <StatCell title={t`Votes per round`} value={value} />
}

function SpectatorsCell(props: { readonly figures: Figures }) {
  const { t } = useLingui()
  const f = useFormat()
  const value = perRoundOf(props.figures.spectatorsPerRound, (v) =>
    f.number(v, { maximumFractionDigits: 1 }),
  )
  return <StatCell title={t`Spectators per round`} value={value} />
}

function TimeCell(props: { readonly figures: Figures }) {
  const { t } = useLingui()
  const f = useFormat()
  return (
    <StatCell
      title={t`Total time to reveal`}
      value={f.duration(props.figures.seconds * 1000, 'compact')}
    />
  )
}
