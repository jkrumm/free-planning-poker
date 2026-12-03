import type { BoxSlot } from 'basalt-ui'
import { ChartCard, Heatmap } from 'basalt-ui/charts'
import { statsStrings as words } from '../../strings.stats.en.ts'
import type { Stats } from './contract.ts'
import { useStats } from './live.ts'
import { format } from './model.ts'
import { ReadAt } from './read-at.tsx'
import { seriesColor } from './series.ts'

export type WhenSnapshot = Pick<Stats, 'computedAt' | 'heatmap'>

type Cell = Stats['heatmap'][number]

const hourOf = (cell: Cell) => String(cell.hour).padStart(2, '0')
const weekdayOf = (cell: Cell) => words.weekdays[cell.weekday - 1] ?? ''
const roundsOf = (cell: Cell) => cell.rounds
const hours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'))

/** The card's chart slot, made outside the island so no component is declared while it renders. */
const heatmapChart =
  (cells: Stats['heatmap']): BoxSlot =>
  (box) => (
    <Heatmap
      height={box.height}
      label={words.heatmap.text}
      data={cells}
      x={{ value: hourOf, order: hours }}
      y={{ value: weekdayOf, order: words.weekdays }}
      value={roundsOf}
      color={seriesColor}
      format={(rounds) => format.number(rounds)}
      tooltip={{ valueLabel: words.heatmap.value }}
    />
  )

export function When({ snapshot }: { snapshot: WhenSnapshot }) {
  const stats = useStats(snapshot)
  return (
    <div className="flex flex-col gap-4" data-stats="when">
      <ChartCard
        title={words.heatmap.text}
        subtitle={words.heatmap.sub}
        chart={heatmapChart(stats.heatmap)}
      />
      <ReadAt computedAt={stats.computedAt} />
    </div>
  )
}
