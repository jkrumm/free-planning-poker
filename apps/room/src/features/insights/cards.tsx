import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { useFormat } from 'basalt-ui'
import type { BoxSlot } from 'basalt-ui'
import { StatCard } from 'basalt-ui/cards'
import { Bars, ChartCard, Lines, MiniBars } from 'basalt-ui/charts'
import tokens from '../../basalt.tokens.ts'
import type { Figures, Session, Win } from './insights.rules.ts'

/** The cards of the panel, in the order they are read: what the room did, then how it agreed, then who took part. */
export function InsightCards(props: { readonly figures: Figures }) {
  const { figures } = props
  return (
    <>
      <div data-testid="insights-rounds" data-count={figures.rounds}>
        <RoundsCard figures={figures} />
      </div>
      <div data-testid="insights-consensus" data-share={figures.consensusShare ?? ''}>
        <ConsensusCard figures={figures} />
      </div>
      <div data-testid="insights-spread" data-positions={figures.spread ?? ''}>
        <SpreadCard figures={figures} />
      </div>
      <div data-testid="insights-reveal" data-seconds={figures.secondsToReveal ?? ''}>
        <RevealCard figures={figures} />
      </div>
      <div data-testid="insights-wins" data-cards={figures.wins.length}>
        <WinsCard figures={figures} />
      </div>
      <div data-testid="insights-votes" data-votes={figures.votes}>
        <VotesCard figures={figures} />
      </div>
      <div data-testid="insights-spectators" data-count={figures.spectators}>
        <SpectatorsCard figures={figures} />
      </div>
    </>
  )
}

/** The loading state: the first card, empty. One card keeps the sheet from scrolling while nothing in it can be focused. */
export function InsightSkeleton() {
  const { t } = useLingui()
  return <ChartCard title={t`Rounds per session`} phase="loading" />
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
const barsOfSessions =
  (spark: {
    readonly points: readonly { readonly value: number; readonly label: string }[]
    readonly sentence: string
    readonly format: (value: number) => string
  }): BoxSlot =>
  (box) =>
    (
      // MiniBars, not Sparkline: basalt-ui draws the Sparkline's "now" dot half outside a fluid plot and the card reports the
      // 3 px as overflow (filed upstream as "Sparkline now dot overflows its box by 3 px in a StatCard"). A session is a
      // discrete step, so bars read as well as a line; the row that deletes this seam may go back to Sparkline.
      <MiniBars
        points={spark.points}
        height={box.height}
        sentence={spark.sentence}
        format={spark.format}
      />
    )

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
      y={{ format: chart.format, domain: { floor: 0 } }}
      series={[
        {
          mark: 'line',
          key: 'rounds',
          label: chart.name,
          color: tokens.series.insights.rounds,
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
          color: tokens.series.insights.wins,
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

function RoundsCard(props: { readonly figures: Figures }) {
  const { t } = useLingui()
  const f = useFormat()
  const { figures } = props
  const { sessions } = figures
  const roundsText = plural(figures.rounds, { one: '# round', other: '# rounds' })
  const sessionsText = plural(sessions.length, { one: 'in # session', other: 'in # sessions' })
  const summary = `${roundsText} ${sessionsText}`
  const perSession = sessions.map(
    (session) => `${f.date(session.date, 'day')}: ${f.number(session.rounds)}`,
  )
  return (
    <ChartCard
      title={t`Rounds per session`}
      subtitle={t`One session is one day.`}
      figure={{ value: figures.rounds, label: t`Total`, period: sessionsText }}
      chart={linesOf({
        label: t`Rounds per session`,
        name: t`Rounds`,
        summary: `${summary}. ${f.list(perSession)}`,
        sessions,
        format: (value) => f.number(value),
      })}
    />
  )
}

function ConsensusCard(props: { readonly figures: Figures }) {
  const { t } = useLingui()
  const f = useFormat()
  const { figures } = props
  const share = figures.consensusShare
  const points = pointsOf(
    figures.sessions,
    (s) => s.consensusShare * 100,
    (s) => f.date(s.date, 'day'),
  )
  const { from, to } = useSpan(figures)
  const value = share === null ? null : f.percent(share)
  const sentence = t`Share of rounds with consensus in each session, from ${from} to ${to}`
  return (
    <StatCard
      title={t`Rounds with consensus`}
      value={value}
      sub={t`Everyone played the same card`}
      chart={barsOfSessions({ points, sentence, format: (v) => f.percent(v / 100) })}
    />
  )
}

function SpreadCard(props: { readonly figures: Figures }) {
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
    <StatCard
      title={t`Typical spread`}
      value={
        figures.spread === null ? null : f.number(figures.spread, { maximumFractionDigits: 1 })
      }
      unit={t`positions`}
      sub={t`Lowest to highest card`}
      chart={barsOfSessions({
        points,
        sentence,
        format: (v) => f.number(v, { maximumFractionDigits: 1 }),
      })}
    />
  )
}

function RevealCard(props: { readonly figures: Figures }) {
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
    <StatCard
      title={t`Time to reveal`}
      value={
        figures.secondsToReveal === null
          ? null
          : f.duration(figures.secondsToReveal * 1000, 'compact')
      }
      sub={t`Start of a round to reveal`}
      chart={barsOfSessions({ points, sentence, format: (v) => f.duration(v * 1000, 'compact') })}
      footer={[
        { label: t`Time to reveal in all`, value: f.duration(figures.seconds * 1000, 'compact') },
      ]}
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
      title={t`How often each card wins`}
      subtitle={t`The final value of each decided topic`}
      phase="ready"
      empty={
        wins.length === 0
          ? { cause: t`No topic has a final value yet. Settle one and its card appears here.` }
          : null
      }
      chart={barsOf({
        label: t`How often each card wins`,
        name: t`Topics`,
        summary,
        wins,
      })}
    />
  )
}

function VotesCard(props: { readonly figures: Figures }) {
  const { t } = useLingui()
  const f = useFormat()
  const { figures } = props
  const perRound = figures.votesPerRound
  return (
    <StatCard
      title={t`Votes`}
      value={figures.votes}
      sub={plural(figures.rounds, { one: 'in # round', other: 'in # rounds' })}
      footer={[
        {
          label: t`Per round`,
          value: perRound === null ? '' : f.number(perRound, { maximumFractionDigits: 1 }),
        },
      ]}
    />
  )
}

function SpectatorsCard(props: { readonly figures: Figures }) {
  const { t } = useLingui()
  const f = useFormat()
  const { figures } = props
  const perRound = figures.spectatorsPerRound
  return (
    <StatCard
      title={t`Spectators`}
      value={figures.spectators}
      sub={plural(figures.rounds, { one: 'in # round', other: 'in # rounds' })}
      footer={[
        {
          label: t`Per round`,
          value: perRound === null ? '' : f.number(perRound, { maximumFractionDigits: 1 }),
        },
      ]}
    />
  )
}
