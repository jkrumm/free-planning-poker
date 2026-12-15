import type { BoxSlot } from 'basalt-ui'
import { ChartCard, Heatmap } from 'basalt-ui/charts'
import { statsStrings as words } from '../../strings.stats.en.ts'
import { useHistory, type HistoryState } from './live.ts'
import {
  COHORT_LATER,
  cohortCells,
  cohortMonths,
  format,
  monthLabel,
  percent,
  type CohortCell,
} from './model.ts'
import { seriesColor } from './series.ts'
import './stats.css'

const monthOf = (cell: CohortCell) => cell.cohort
const laterOf = (cell: CohortCell) => String(cell.later)
const shareOf = (cell: CohortCell) => cell.share
const later = Array.from({ length: COHORT_LATER + 1 }, (_, month) => String(month))
const share = [0, 1] as const

/** The card's phase for the state of the history read. */
const phaseOf = (state: HistoryState, retry: () => void) =>
  state.status === 'ready'
    ? ('ready' as const)
    : state.status === 'loading'
      ? ('loading' as const)
      : { tag: 'error' as const, retry, message: words.cohorts.failed }

/** The chart slot is made outside the island so no component is declared while it renders. */
const cohortChart =
  (cells: CohortCell[], rows: string[]): BoxSlot =>
  (box) => (
    <Heatmap
      height={box.height}
      label={`${words.cohorts.text}: ${words.cohorts.sub}`}
      data={cells}
      x={{ value: laterOf, order: later, ticks: later }}
      y={{ value: monthOf, order: rows, format: monthLabel }}
      value={shareOf}
      color={seriesColor}
      domain={share}
      format={percent}
      tooltip={{
        valueLabel: words.cohorts.value,
        rows: (cell) => [
          { label: words.cohorts.active, value: format.number(cell.active) },
          { label: words.cohorts.size, value: format.number(cell.size) },
        ],
      }}
    />
  )

/**
 * Whether the people of a month keep voting: a triangle of the last 24 months of first votes against the months after
 * them, each cell the share of the cohort still voting, from the history the page already holds.
 */
export function Cohorts() {
  const { state, retry } = useHistory()
  const ready = state.status === 'ready'
  const cells = ready ? cohortCells(state.history.months) : []
  const rows = ready ? cohortMonths(state.history.months) : []
  return (
    <div className="w-full" data-stats="cohorts">
      <ChartCard
        headingLevel={2}
        title={words.cohorts.text}
        subtitle={words.cohorts.sub}
        height="tall"
        phase={phaseOf(state, retry)}
        empty={ready && cells.length === 0 ? { cause: words.cohorts.empty } : null}
        chart={cohortChart(cells, rows)}
      />
    </div>
  )
}
