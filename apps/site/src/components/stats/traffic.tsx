import type { BoxSlot } from 'basalt-ui'
import { BarList } from 'basalt-ui/cards'
import { CartesianChart, ChartCard } from 'basalt-ui/charts'
import type { StatsWords } from '../../strings.stats.en.ts'
import type { Traffic as Answer } from './contract.ts'
import { Island, type IslandProps } from './island.tsx'
import { phaseOf, useTraffic } from './live.ts'
import {
  byMonth,
  calendarDay,
  fill,
  formatFor,
  lastDays,
  percent,
  rankedShares,
  trafficRows,
  trafficTotals,
  type RankedShare,
  type TrafficRow,
} from './model.ts'
import { countryName } from './countries.ts'
import { LINE_GUTTER, mutedInk, strongInk } from './series.ts'
import './stats.css'

type Words = StatsWords['traffic']

const trafficChart =
  (answer: Answer, words: Words, locale: string): BoxSlot =>
  (box) => {
    const f = formatFor(locale)
    const { days, switchedOn } = answer
    const whole = (value: number) => f.number(value, { maximumFractionDigits: 0 })
    const perMonth = (metric: string, values: number[]) =>
      `${fill(words.perMonth, { metric })}: ${byMonth(
        lastDays(days.from ?? '', values, values.length),
        'sum',
        f,
      )}`
    return (
      <CartesianChart
        height={box.height}
        label={`${words.text}: ${words.sub}`}
        summary={`${perMonth(words.visits, days.visits)}. ${perMonth(words.pageViews, days.pageViews)}`}
        data={trafficRows(answer)}
        x={{ value: (row: TrafficRow) => row.date, format: (date: Date) => f.date(date) }}
        y={{ domain: { floor: 0 }, format: whole, gutter: LINE_GUTTER }}
        // End labels need a leader here, which reads as a spike on the last day.
        naming="legend"
        events={switchedOn === null ? [] : [{ at: new Date(switchedOn), label: words.counter }]}
        series={[
          {
            mark: 'line',
            key: 'pageViews',
            label: words.pageViews,
            color: mutedInk,
            y: (row: TrafficRow) => row.pageViews,
            format: whole,
          },
          {
            mark: 'line',
            key: 'visits',
            label: words.visits,
            color: strongInk,
            weight: 'strong',
            y: (row: TrafficRow) => row.visits,
            format: whole,
          },
        ]}
      />
    )
  }

const TOP_COUNTRIES = 10
/** Neither names one country: the visits of none known, and the rest of the list in one entry. */
const isCountry = (name: string) => name !== 'unknown' && name !== 'other'

/** Who finds the site: visits and page views a day, then the countries, sources and devices of the visits. */
function TrafficCards({ words, locale }: IslandProps<Words>) {
  const { state, retry } = useTraffic()
  const f = formatFor(locale)
  const answer = state.status === 'ready' ? state.data : undefined
  const totals = answer && trafficTotals(answer)
  const phase = phaseOf(state, retry, words.failed)
  const nothing = answer !== undefined && totals?.visits === 0
  const items = (list: RankedShare[], nameOf: (name: string) => string) =>
    list.map(({ name, value, share }) => ({
      key: name,
      label: nameOf(name),
      value,
      // A share that rounds to nothing is still some visits.
      secondary: share < 0.005 ? `<${percent(0.01, f)}` : percent(share, f),
    }))
  const lists = {
    countries: items(rankedShares(answer?.countries ?? [], TOP_COUNTRIES, isCountry), (name) =>
      countryName(name, locale),
    ),
    sources: items(
      rankedShares(answer?.sources ?? [], 6),
      (name) => words.sourceNames[name as keyof Words['sourceNames']] ?? name,
    ),
    devices: items(
      rankedShares(answer?.devices ?? [], 4),
      (name) => words.deviceNames[name as keyof Words['deviceNames']] ?? name,
    ),
  }
  const emptyOf = (list: readonly unknown[]) =>
    answer !== undefined && list.length === 0 ? { cause: words.empty } : null
  return (
    <>
      <ChartCard
        headingLevel={2}
        title={words.text}
        subtitle={words.sub}
        phase={phase}
        empty={nothing ? { cause: words.empty } : null}
        figure={{
          label: words.visits,
          value: totals ? f.number(totals.visits) : null,
          period: words.period,
          facts: totals && [`${words.pageViews}: ${f.number(totals.pageViews)}`],
        }}
        footer={
          answer?.switchedOn
            ? { line: [fill(words.counterNote, { day: f.date(calendarDay(answer.switchedOn)) })] }
            : undefined
        }
        chart={answer ? trafficChart(answer, words, locale) : () => null}
      />
      <div className="grid grid-cols-1 gap-4" data-stats-grid="pair">
        <BarList
          headingLevel={2}
          title={words.countries}
          subtitle={words.countriesSub}
          bodyRows={TOP_COUNTRIES}
          items={lists.countries}
          phase={phase}
          empty={emptyOf(lists.countries)}
        />
        <div className="flex flex-col gap-4">
          <BarList
            headingLevel={2}
            title={words.sources}
            subtitle={words.listSub}
            bodyRows={5}
            items={lists.sources}
            phase={phase}
            empty={emptyOf(lists.sources)}
          />
          <BarList
            headingLevel={2}
            title={words.devices}
            subtitle={words.listSub}
            bodyRows={3}
            items={lists.devices}
            phase={phase}
            empty={emptyOf(lists.devices)}
          />
        </div>
      </div>
    </>
  )
}

export function Traffic({ words, locale }: IslandProps<Words>) {
  return (
    <Island locale={locale} name="traffic">
      <TrafficCards words={words} locale={locale} />
    </Island>
  )
}
