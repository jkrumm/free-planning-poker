import { useControl, type BoxSlot } from 'basalt-ui'
import { CartesianChart, ChartCard } from 'basalt-ui/charts'
import { filterSlot, spec, useLocalControl } from 'basalt-ui/controls'
import { statsStrings as words } from '../../strings.stats.en.ts'
import { useHistory } from './live.ts'
import {
  format,
  historyMetrics,
  historyRows,
  type HistoryMetric,
  type HistoryRow,
} from './model.ts'
import { estimatesColor, roomsColor, usersColor } from './series.ts'
import './stats.css'

const options = historyMetrics.map((value) => ({ value, label: words.history.metrics[value] }))

/** The hue of what a metric counts. */
const metricColor = {
  votes: estimatesColor,
  rounds: estimatesColor,
  estimatorsNew: usersColor,
  roomsCreated: roomsColor,
} satisfies Record<HistoryMetric, typeof usersColor>

const average = (value: number) => format.number(value, { maximumFractionDigits: 1 })

/** The card's chart slot, made outside the island so no component is declared while it renders. */
const historyChart =
  (rows: HistoryRow[], metric: HistoryMetric): BoxSlot =>
  (box) => (
    <CartesianChart
      height={box.height}
      label={`${words.history.metrics[metric]}: ${words.history.text}`}
      data={rows}
      x={{ value: (row: HistoryRow) => row.date, format: (date: Date) => format.date(date) }}
      y={{ title: `${words.history.metrics[metric]} ${words.history.perWorkingDay}` }}
      y2={{ title: `${words.history.accumulated} ${words.history.metrics[metric].toLowerCase()}` }}
      series={[
        {
          mark: 'bar',
          key: 'bar',
          label: `${words.history.metrics[metric]} ${words.history.perWorkingDay}`,
          color: metricColor[metric],
          opacity: () => 0.45,
          y: (row: HistoryRow) => row.bar,
          format: (value: number) => format.number(value),
        },
        {
          mark: 'line',
          key: 'average',
          label: words.history.average,
          color: metricColor[metric],
          weight: 'strong',
          gaps: 'connect',
          y: (row: HistoryRow) => row.average,
          format: average,
        },
        {
          mark: 'line',
          key: 'accumulated',
          label: `${words.history.accumulated} ${words.history.metrics[metric].toLowerCase()}`,
          color: metricColor[metric],
          dash: true,
          axis: 'right',
          y: (row: HistoryRow) => row.accumulated,
          format: (value: number) => format.number(value),
        },
      ]}
    />
  )

/** One metric a day, with its average and its running total on the right axis, from the first day of the history. */
export function History() {
  const { state, retry } = useHistory()
  const control = useLocalControl<HistoryMetric>('votes', {
    key: 'metric',
    kind: 'enum',
    options,
  })
  const [metric] = useControl(control)
  const rows = state.status === 'ready' ? historyRows(state.history.days, metric) : []
  const first = rows[0]
  const last = rows.at(-1)
  return (
    <div className="w-full" data-stats="history">
      <ChartCard
        headingLevel={2}
        title={words.history.text}
        subtitle={words.history.sub}
        height="tall"
        controls={filterSlot([spec(control, words.history.metric, { as: 'segmented' })])}
        phase={
          state.status === 'ready'
            ? 'ready'
            : state.status === 'loading'
              ? 'loading'
              : { tag: 'error', retry, message: words.history.failed }
        }
        empty={
          state.status === 'ready' && rows.length === 0 ? { cause: words.history.empty } : null
        }
        figure={{
          label: words.history.metrics[metric],
          value: last === undefined ? null : format.number(last.accumulated),
          period:
            first === undefined ? undefined : `${words.history.since} ${format.date(first.date)}`,
        }}
        chart={historyChart(rows, metric)}
      />
    </div>
  )
}
