import type { BoxSlot } from 'basalt-ui'
import { Bars, ChartCard } from 'basalt-ui/charts'
import { statsStrings as words } from '../../strings.stats.en.ts'
import type { Stats } from './contract.ts'
import { useStats } from './live.ts'
import { format } from './model.ts'
import { ReadAt } from './read-at.tsx'
import { seriesColor } from './series.ts'

export type WeeksSnapshot = Pick<Stats, 'computedAt' | 'weeks'>

const weekOf = (row: Stats['weeks'][number]) =>
  // Day and month only: 52 Mondays never repeat one, and the short label keeps the axis' ticks apart.
  format.date(row.week as `${number}-${number}-${number}`, 'day')

/** The card's chart slot, made outside the island so no component is declared while it renders. */
const weeksChart =
  (weeks: Stats['weeks']): BoxSlot =>
  (box) => (
    <Bars
      height={box.height}
      label={words.weeks.text}
      data={weeks}
      x={{ value: weekOf }}
      series={[
        {
          mark: 'bar',
          key: 'rounds',
          label: words.weeks.series,
          color: seriesColor,
          y: (row) => row.rounds,
        },
      ]}
    />
  )

export function Weeks({ snapshot }: { snapshot: WeeksSnapshot }) {
  const stats = useStats(snapshot)
  return (
    <div className="flex flex-col gap-4" data-stats="weeks">
      <ChartCard
        title={words.weeks.text}
        subtitle={words.weeks.sub}
        chart={weeksChart(stats.weeks)}
      />
      <ReadAt computedAt={stats.computedAt} />
    </div>
  )
}
