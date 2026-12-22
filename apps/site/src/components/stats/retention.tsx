import { useControl, type BoxSlot } from 'basalt-ui'
import { CartesianChart, ChartCard, type SeriesColor } from 'basalt-ui/charts'
import { filterSlot, spec, useLocalControl } from 'basalt-ui/controls'
import type { StatsWords } from '../../strings.stats.en.ts'
import { Island, type IslandProps } from './island.tsx'
import { phaseOf, useHistory } from './live.ts'
import { byMonth, fill, formatFor, retentionRows, type RetentionRow } from './model.ts'
import { roomsColor, usersColor } from './series.ts'
import './stats.css'

type Words = StatsWords['retention']

type Pane = { key: 'users' | 'rooms'; label: string; color: SeriesColor }

/** One pane: users and rooms are of different size, so each has its own scale over the one time axis. */
const retentionPane =
  (rows: RetentionRow[], { key, label, color }: Pane, words: Words, locale: string): BoxSlot =>
  (box) => {
    const f = formatFor(locale)
    const levels = rows.map((row) => ({ date: row.date, value: row[key] }))
    return (
      <CartesianChart
        height={box.height}
        label={label}
        // The axis title names the one line of the pane.
        naming="legend"
        summary={`${fill(words.atMonthEnd, { metric: label })}: ${byMonth(levels, 'last', f)}`}
        data={rows}
        x={{
          value: (row: RetentionRow) => row.date,
          format: (date: Date) => f.date(date),
          // Three years on a phone: the day would run one tick into the next.
          tickFormat: (date: Date) => f.date(date, 'month', { month: 'short' }),
        }}
        y={{ title: label, domain: { floor: 0 } }}
        series={[
          {
            mark: 'line',
            key,
            label,
            color,
            weight: 'strong',
            y: (row: RetentionRow) => row[key],
            format: (value: number) => f.number(value),
          },
        ]}
      />
    )
  }

/**
 * Whether people keep coming back: returning users over returning rooms on one time axis. The switch keeps those of the
 * last 30 days, as v1 did; off, they are added up from the first day.
 */
function RetentionCard({ words, locale }: IslandProps<Words>) {
  const { state, retry } = useHistory()
  const control = useLocalControl(true, { key: 'reduce', kind: 'boolean' })
  const [reduced] = useControl(control)
  const ready = state.status === 'ready'
  const rows = ready ? retentionRows(state.data.days, reduced) : []
  const pane = (one: Pane) => ({ chart: retentionPane(rows, one, words, locale) })
  return (
    <ChartCard
      headingLevel={2}
      title={words.text}
      subtitle={reduced ? words.sub : words.subAll}
      info={words.info}
      height="tall"
      controls={filterSlot([spec(control, words.reduce)])}
      phase={phaseOf(state, retry, words.failed)}
      empty={ready && rows.length === 0 ? { cause: words.empty } : null}
      panes={[
        pane({ key: 'users', label: words.users, color: usersColor }),
        pane({ key: 'rooms', label: words.rooms, color: roomsColor }),
      ]}
    />
  )
}

export function Retention({ words, locale }: IslandProps<Words>) {
  return (
    <Island locale={locale} name="retention">
      <RetentionCard words={words} locale={locale} />
    </Island>
  )
}
