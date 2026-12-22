import type { BoxSlot } from 'basalt-ui'
import { ChartCard, Heatmap } from 'basalt-ui/charts'
import type { StatsWords } from '../../strings.stats.en.ts'
import type { Stats } from './contract.ts'
import { Island, type IslandProps } from './island.tsx'
import { useStats } from './live.ts'
import { busiestHour, fill, formatFor } from './model.ts'
import { estimatesColor } from './series.ts'

export type WhenSnapshot = Pick<Stats, 'computedAt' | 'heatmap'>

type Words = StatsWords['when']
type Cell = Stats['heatmap'][number]

const twoDigits = (hour: number) => String(hour).padStart(2, '0')
const hourOf = (cell: Cell) => twoDigits(cell.hour)
const weekdayOf = (cell: Cell) => String(cell.weekday)
const roundsOf = (cell: Cell) => cell.rounds
const hours = Array.from({ length: 24 }, (_, hour) => twoDigits(hour))
const weekdays = Array.from({ length: 7 }, (_, index) => String(index + 1))

/** The card's chart slot, made outside the island so no component is declared while it renders. */
const heatmapChart =
  (cells: Stats['heatmap'], words: Words, locale: string): BoxSlot =>
  (box) => (
    <Heatmap
      height={box.height}
      label={words.text}
      data={cells}
      color={estimatesColor}
      x={{ value: hourOf, order: hours }}
      y={{
        value: weekdayOf,
        order: weekdays,
        format: (weekday) => words.weekdays[Number(weekday) - 1] ?? '',
      }}
      value={roundsOf}
      format={(rounds) => formatFor(locale).number(rounds)}
      legend={{ label: words.rounds }}
      tooltip={{ valueLabel: words.rounds }}
    />
  )

export function When({ snapshot, locale, words }: IslandProps<Words> & { snapshot: WhenSnapshot }) {
  const stats = useStats(snapshot)
  const f = formatFor(locale)
  // An hour nobody played in is no cell, so the grid shows where the rounds are.
  const played = stats.heatmap.filter((cell) => cell.rounds > 0)
  const peak = busiestHour(played)
  const perDay = words.weekdayNames.map((name, index) => {
    const rounds = played
      .filter((cell) => cell.weekday === index + 1)
      .reduce((sum, cell) => sum + cell.rounds, 0)
    return `${name}: ${f.number(rounds)}`
  })
  return (
    <Island locale={locale} name="when">
      <ChartCard
        headingLevel={2}
        title={words.text}
        subtitle={words.sub}
        info={words.info}
        empty={peak === undefined ? { cause: words.empty } : null}
        figure={{
          label: words.busiest,
          value: peak
            ? fill(words.peak, {
                day: words.weekdayNames[peak.weekday - 1] ?? '',
                from: `${twoDigits(peak.hour)}:00`,
                to: `${twoDigits((peak.hour + 1) % 24)}:00`,
              })
            : null,
          period: peak && fill(words.roundsCounted, { rounds: f.number(peak.rounds) }),
        }}
        chart={heatmapChart(played, words, locale)}
      />
      {/* The grid's cells are read one by one with the arrow keys; the days as text for a screen reader. */}
      <p className="sr-only">
        {words.perDay}: {perDay.join('; ')}
      </p>
    </Island>
  )
}
