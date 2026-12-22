import { StatCard } from 'basalt-ui/cards'
import { Facts } from 'basalt-ui/page'
import type { StatsWords } from '../../strings.stats.en.ts'
import type { Stats } from './contract.ts'
import { Island, type IslandProps } from './island.tsx'
import { useStats } from './live.ts'
import {
  calendarDay,
  fill,
  formatFor,
  highestPeak,
  topFigures,
  weekChange,
  type TopFigure,
} from './model.ts'
import { ReadAt } from './read-at.tsx'
import { figureSeries } from './series.ts'
import './stats.css'

export type FiguresSnapshot = Pick<
  Stats,
  'computedAt' | 'totals' | 'last7' | 'tablesOpen' | 'tablesOpenByDay' | 'weekOverWeek'
>

/** The hue of what a figure counts, as its chart draws it: votes and rounds are both estimates. */
const seriesOf = {
  votes: figureSeries.estimates,
  rounds: figureSeries.estimates,
  estimatorsNew: figureSeries.users,
  roomsCreated: figureSeries.rooms,
} satisfies Record<TopFigure, (typeof figureSeries)['users']>

/**
 * The top of the page: the time of the figures beside the heading, then votes, rounds, new voters and rooms of the last
 * seven complete days against the seven before, with this week so far and all time under each. The answer counts new
 * voters by week only, so under them stands who opened the app, which is more people, by its own name.
 */
export function Figures({
  snapshot,
  locale,
  words,
  asOf,
  reportLink,
}: IslandProps<StatsWords['figures']> & {
  snapshot: FiguresSnapshot
  asOf: string
  /** The words of the link to `/data`, only where the build shows that page. */
  reportLink?: string | undefined
}) {
  const stats = useStats(snapshot)
  const f = formatFor(locale)
  const { totals, last7, weekOverWeek } = stats
  const peak = highestPeak(stats)
  const count = (value: number | undefined) => (value === undefined ? null : f.number(value))
  return (
    <>
      <div
        className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground"
        data-stats="read-at"
      >
        <ReadAt computedAt={stats.computedAt} locale={locale} label={asOf} />
        {reportLink !== undefined && (
          <a
            href="/data"
            className="inline-flex min-h-6 items-center underline underline-offset-4 hover:text-foreground"
          >
            {reportLink}
          </a>
        )}
      </div>
      <Island locale={locale} name="figures">
        <div className="grid grid-cols-1 gap-4" data-stats-grid="kpis">
          {topFigures.map((key) => {
            const change = weekChange(last7?.current[key], last7?.previous[key], f)
            const allTime = key === 'estimatorsNew' ? totals.users : totals[key]
            return (
              <StatCard
                key={key}
                headingLevel={2}
                title={words.titles[key]}
                subtitle={
                  last7 && fill(words.period, { day: f.date(calendarDay(last7.current.to), 'day') })
                }
                value={count(last7?.current[key])}
                series={seriesOf[key]}
                delta={
                  change === undefined
                    ? undefined
                    : { value: change, polarity: 'neutral', label: words.change }
                }
                footer={[
                  { label: words.weekSoFar, value: count(weekOverWeek.current[key]) ?? '—' },
                  {
                    label: key === 'estimatorsNew' ? words.openedApp : words.allTime,
                    value: count(allTime) ?? '—',
                  },
                ]}
              />
            )
          })}
        </div>
        <Facts
          layout="inline"
          rows={[
            // An older answer has the votes only, which stand in their card.
            ...(totals.estimates === undefined
              ? []
              : [{ label: words.estimates, value: f.number(totals.estimates) }]),
            { label: words.tablesOpen, value: f.number(stats.tablesOpen) },
            ...(peak === undefined ? [] : [{ label: words.tablesPeak, value: f.number(peak) }]),
          ]}
        />
      </Island>
    </>
  )
}
