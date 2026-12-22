import type { BoxSlot } from 'basalt-ui'
import { CartesianChart, ChartCard } from 'basalt-ui/charts'
import type { StatsWords } from '../../strings.stats.en.ts'
import { Island, type IslandProps } from './island.tsx'
import { phaseOf, useHistory } from './live.ts'
import { formatFor, loyalty, percent, type Loyalty, type LoyaltyRow } from './model.ts'
import { faintInk, LINE_GUTTER, mutedInk, usersColor } from './series.ts'
import './stats.css'

type Words = StatsWords['cohorts']

/** From the newest year back: it wears the hue of users, the years before it recede in ink. */
const yearColors = [usersColor, mutedInk, faintInk]

const loyaltyChart =
  ({ years, rows }: Loyalty, words: Words, locale: string): BoxSlot =>
  (box) => {
    const share = (value: number) => percent(value, formatFor(locale))
    const monthOf = (value: number) => String(value)
    return (
      <CartesianChart
        height={box.height}
        label={`${words.text}: ${words.sub}`}
        table
        data={rows}
        x={{
          value: (row: LoyaltyRow) => row.later,
          format: monthOf,
          title: words.later,
          ticks: rows.map((row) => row.later),
        }}
        y={{ domain: { floor: 0 }, format: share, gutter: LINE_GUTTER }}
        // Two years end so close that their end labels change places.
        naming="legend"
        series={years.map((year, index) => {
          const back = years.length - 1 - index
          return {
            mark: 'line' as const,
            key: year,
            label: year,
            color: yearColors[back] ?? faintInk,
            // Two inks are close on a phone, so the year before last is dashed too.
            dash: back > 1,
            weight: back === 0 ? ('strong' as const) : ('quiet' as const),
            y: (row: LoyaltyRow) => row.shares[year] ?? null,
            format: share,
          }
        })}
      />
    )
  }

/** Whether the people of a year keep voting: a line per year over the months after the first vote. */
function CohortsCard({ words, locale }: IslandProps<Words>) {
  const { state, retry } = useHistory()
  const ready = state.status === 'ready'
  const shown: Loyalty = ready ? loyalty(state.data) : { years: [], rows: [] }
  return (
    <ChartCard
      headingLevel={2}
      title={words.text}
      subtitle={words.sub}
      info={words.info}
      phase={phaseOf(state, retry, words.failed)}
      empty={ready && shown.years.length === 0 ? { cause: words.empty } : null}
      chart={loyaltyChart(shown, words, locale)}
    />
  )
}

export function Cohorts({ words, locale }: IslandProps<Words>) {
  return (
    <Island locale={locale} name="cohorts">
      <CohortsCard words={words} locale={locale} />
    </Island>
  )
}
