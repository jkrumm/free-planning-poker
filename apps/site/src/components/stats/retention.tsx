import { useState } from 'react'
import type { BoxSlot } from 'basalt-ui'
import { CartesianChart, ChartCard } from 'basalt-ui/charts'
import { Switch } from 'basalt-ui/ui/switch'
import { statsStrings as words } from '../../strings.stats.en.ts'
import { useHistory, type HistoryState } from './live.ts'
import {
  format,
  percent,
  retentionRows,
  returningShareRows,
  type RetentionRow,
  type ReturningShareRow,
} from './model.ts'
import { roomsColor, seriesColor } from './series.ts'
import './stats.css'

const count = (value: number) => format.number(value)

/** The card's phase for the state of the history read. */
const phaseOf = (state: HistoryState, retry: () => void, failed: string) =>
  state.status === 'ready'
    ? ('ready' as const)
    : state.status === 'loading'
      ? ('loading' as const)
      : { tag: 'error' as const, retry, message: failed }

/** The chart slots are made outside the island so no component is declared while it renders. */
const retentionChart =
  (rows: RetentionRow[]): BoxSlot =>
  (box) => (
    <CartesianChart
      height={box.height}
      label={`${words.retention.text}: ${words.retention.sub}`}
      data={rows}
      x={{ value: (row: RetentionRow) => row.date, format: (date: Date) => format.date(date) }}
      y={{ title: words.retention.users }}
      y2={{ title: words.retention.rooms }}
      series={[
        {
          mark: 'line',
          key: 'users',
          label: words.retention.users,
          color: seriesColor,
          weight: 'strong',
          y: (row: RetentionRow) => row.users,
          format: count,
        },
        {
          mark: 'line',
          key: 'rooms',
          label: words.retention.rooms,
          color: roomsColor,
          weight: 'strong',
          axis: 'right',
          y: (row: RetentionRow) => row.rooms,
          format: count,
        },
      ]}
    />
  )

const shareChart =
  (rows: ReturningShareRow[]): BoxSlot =>
  (box) => (
    <CartesianChart
      height={box.height}
      label={`${words.returning.text}: ${words.returning.sub}`}
      data={rows}
      x={{ value: (row: ReturningShareRow) => row.date, format: (date: Date) => format.date(date) }}
      y={{ title: words.returning.axis, format: percent, domain: { floor: 0 }, gutter: 44 }}
      series={[
        {
          mark: 'line',
          key: 'share',
          label: words.returning.series,
          color: seriesColor,
          weight: 'strong',
          y: (row: ReturningShareRow) => row.share,
          format: percent,
        },
      ]}
    />
  )

/**
 * Whether people keep coming back, as v1 drew it: returning users on the left axis and returning rooms on the right, with
 * the switch on by default, then the weekly share of users who had played before.
 */
export function Retention() {
  const { state, retry } = useHistory()
  const [reduced, setReduced] = useState(true)
  const ready = state.status === 'ready'
  const rows = ready ? retentionRows(state.history.days, reduced) : []
  const weeks = ready ? returningShareRows(state.history.weeks) : []
  return (
    <div className="flex w-full flex-col gap-4" data-stats="retention">
      <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Switch checked={reduced} onCheckedChange={setReduced} />
        {words.retention.reduce}
      </label>
      <ChartCard
        headingLevel={2}
        title={words.retention.text}
        subtitle={words.retention.sub}
        height="tall"
        phase={phaseOf(state, retry, words.retention.failed)}
        empty={ready && rows.length === 0 ? { cause: words.retention.empty } : null}
        chart={retentionChart(rows)}
      />
      <ChartCard
        headingLevel={2}
        title={words.returning.text}
        subtitle={words.returning.sub}
        phase={phaseOf(state, retry, words.returning.failed)}
        empty={ready && weeks.length === 0 ? { cause: words.returning.empty } : null}
        chart={shareChart(weeks)}
      />
    </div>
  )
}
