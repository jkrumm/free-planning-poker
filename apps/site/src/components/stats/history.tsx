import { useControl, type BoxSlot } from 'basalt-ui'
import { CartesianChart, ChartCard } from 'basalt-ui/charts'
import { filterSlot, spec, useLocalControl } from 'basalt-ui/controls'
import type { StatsWords } from '../../strings.stats.en.ts'
import { Island, type IslandProps } from './island.tsx'
import { phaseOf, useHistory } from './live.ts'
import {
  byMonth,
  fill,
  formatFor,
  historyMetrics,
  historyRanges,
  historyRows,
  type HistoryMetric,
  type HistoryRange,
  type HistoryRow,
} from './model.ts'
import { estimatesColor, roomsColor, usersColor } from './series.ts'
import './stats.css'

type Words = StatsWords['history']

/** The hue of what a metric counts. */
const metricColor = {
  votes: estimatesColor,
  rounds: estimatesColor,
  estimatorsNew: usersColor,
  roomsCreated: roomsColor,
} satisfies Record<HistoryMetric, typeof usersColor>

type Shown = { rows: HistoryRow[]; metric: HistoryMetric; range: HistoryRange }

/** The card's chart slot, made outside the island so no component is declared while it renders. */
const historyChart =
  ({ rows, metric, range }: Shown, words: Words, locale: string): BoxSlot =>
  (box) => {
    const f = formatFor(locale)
    const name = words.metrics[metric]
    const bars = fill(range === 'all' ? words.perWeek : words.perWorkingDay, { metric: name })
    const color = metricColor[metric]
    const count = (value: number) => f.number(value)
    // The running total's step is the day's own figure, weekends included.
    const steps = rows.map((row, index) => ({
      date: row.date,
      value: row.accumulated - (rows[index - 1]?.accumulated ?? 0),
    }))
    return (
      <CartesianChart
        height={box.height}
        label={`${name}: ${words.text}`}
        summary={`${fill(words.perMonth, { metric: name })}: ${byMonth(steps, 'sum', f)}`}
        data={rows}
        x={{ value: (row: HistoryRow) => row.date, format: (date: Date) => f.date(date) }}
        y={{ title: bars }}
        y2={{ title: words.accumulated }}
        series={[
          {
            mark: 'bar',
            key: 'bar',
            label: bars,
            color,
            opacity: () => 0.45,
            y: (row: HistoryRow) => row.bar,
            format: count,
          },
          {
            mark: 'line',
            key: 'average',
            label: range === 'all' ? words.averageWeeks : words.average,
            color,
            weight: 'strong',
            gaps: 'connect',
            y: (row: HistoryRow) => row.average,
            format: (value: number) => f.number(value, { maximumFractionDigits: 1 }),
          },
          {
            mark: 'line',
            key: 'accumulated',
            label: words.accumulated,
            color,
            dash: true,
            axis: 'right',
            y: (row: HistoryRow) => row.accumulated,
            format: count,
          },
        ]}
      />
    )
  }

/** One metric over a range, with its average and its running total on the right axis. */
function HistoryCard({ words, locale }: IslandProps<Words>) {
  const { state, retry } = useHistory()
  const metricControl = useLocalControl<HistoryMetric>('votes', {
    key: 'metric',
    kind: 'enum',
    options: historyMetrics.map((value) => ({ value, label: words.metrics[value] })),
  })
  const rangeControl = useLocalControl<HistoryRange>('12m', {
    key: 'range',
    kind: 'enum',
    options: historyRanges.map((value) => ({ value, label: words.ranges[value] })),
  })
  const [metric] = useControl(metricControl)
  const [range] = useControl(rangeControl)
  const f = formatFor(locale)
  const rows = state.status === 'ready' ? historyRows(state.data.days, metric, range) : []
  const first = rows[0]
  const last = rows.at(-1)
  return (
    <ChartCard
      headingLevel={2}
      title={words.text}
      subtitle={range === 'all' ? words.subWeeks : words.sub}
      height="tall"
      controls={filterSlot([
        spec(metricControl, words.metric, { as: 'segmented' }),
        spec(rangeControl, words.range, { as: 'segmented' }),
      ])}
      phase={phaseOf(state, retry, words.failed)}
      empty={state.status === 'ready' && rows.length === 0 ? { cause: words.empty } : null}
      figure={{
        label: words.metrics[metric],
        value: last === undefined ? null : f.number(last.accumulated),
        period: first === undefined ? undefined : fill(words.since, { day: f.date(first.date) }),
      }}
      chart={historyChart({ rows, metric, range }, words, locale)}
    />
  )
}

export function History({ words, locale }: IslandProps<Words>) {
  return (
    <Island locale={locale} name="history">
      <HistoryCard words={words} locale={locale} />
    </Island>
  )
}
