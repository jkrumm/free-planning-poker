import type { BoxSlot } from 'basalt-ui'
import { Sparkline } from 'basalt-ui/charts'
import { StatCard } from 'basalt-ui/cards'
import { statsStrings as words } from '../../strings.stats.en.ts'
import type { Stats } from './contract.ts'
import { useStats } from './live.ts'
import {
  change,
  consensusByWeek,
  format,
  peaksByDay,
  percent,
  showsChange,
  topFigures,
} from './model.ts'
import { ReadAt } from './read-at.tsx'
import './stats.css'

export type FiguresSnapshot = Pick<
  Stats,
  | 'computedAt'
  | 'totals'
  | 'consensusRate'
  | 'weeks'
  | 'tablesOpen'
  | 'tablesOpenByDay'
  | 'weekOverWeek'
>

/** The consensus card's chart slot, made outside the island so no component is declared while it renders. */
const consensusSpark =
  (weeks: Stats['weeks']): BoxSlot =>
  (box) => (
    <Sparkline
      points={consensusByWeek(weeks)}
      height={box.height}
      sentence={words.consensusRate.spark}
      format={percent}
    />
  )

const tablesSpark =
  (days: Stats['tablesOpenByDay']): BoxSlot =>
  (box) => (
    <Sparkline
      points={peaksByDay(days)}
      height={box.height}
      sentence={words.tablesOpen.spark}
      format={(value) => format.number(value)}
    />
  )

/**
 * The top of the dashboard: the time of the figures beside the page's heading, then this week's votes, new users and
 * rounds, the tables open now and the consensus rate.
 */
export function Figures({
  snapshot,
  reportLink,
}: {
  snapshot: FiguresSnapshot
  /** The words of the link to `/data`, only where the build shows that page. */
  reportLink?: string | undefined
}) {
  const stats = useStats(snapshot)
  const { totals, weekOverWeek } = stats
  // One point draws no line.
  const days = stats.tablesOpenByDay
  const drawn = days.length > 1
  const compared = showsChange(stats.weeks, weekOverWeek.workingDays)
  return (
    <>
      <div
        className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground"
        data-stats="read-at"
      >
        <ReadAt computedAt={stats.computedAt} />
        {reportLink !== undefined && (
          <a
            href="/data"
            className="inline-flex min-h-6 items-center underline underline-offset-4 hover:text-foreground"
          >
            {reportLink}
          </a>
        )}
      </div>
      <div className="@container flex w-full flex-col gap-4" data-stats="figures">
        <div className="grid grid-cols-1 gap-4" data-stats-grid="kpis">
          {topFigures.map((key) => {
            if (key === 'tablesOpen')
              return (
                <StatCard
                  key={key}
                  headingLevel={2}
                  title={words.tablesOpen.text}
                  value={format.number(stats.tablesOpen)}
                  {...(drawn && {
                    chart: tablesSpark(days),
                    // Low, so the cards beside it are not stretched over empty space.
                    height: 32,
                    footer: [
                      {
                        label: words.tablesOpen.footer,
                        // The count of now may be ahead of the last sample, and is a peak too.
                        value: format.number(
                          Math.max(stats.tablesOpen, ...days.map((one) => one.peak)),
                        ),
                      },
                    ],
                  })}
                />
              )
            const delta = compared ? change(weekOverWeek.change[key] ?? null) : undefined
            // New users have no all-time total in the answer, so their footer is last week's same days; a snapshot
            // from before the field has neither, and the card reads as a dash until the live figures arrive.
            const current = weekOverWeek.current[key]
            const previous = weekOverWeek.previous[key]
            const footer: [{ label: string; value: string }] | undefined =
              key === 'estimatorsNew'
                ? previous === undefined
                  ? undefined
                  : [{ label: words.estimatorsNew.footer, value: format.number(previous) }]
                : [{ label: words.allTime, value: format.number(totals[key]) }]
            return (
              <StatCard
                key={key}
                headingLevel={2}
                title={words[key].text}
                value={current === undefined ? null : format.number(current)}
                {...(delta !== undefined && {
                  delta: { value: delta, polarity: 'up-good', label: words.comparison.change },
                })}
                {...(footer !== undefined && { footer })}
              />
            )
          })}
        </div>
        <StatCard
          headingLevel={2}
          title={words.consensusRate.text}
          subtitle={words.allTime}
          value={stats.consensusRate === null ? null : percent(stats.consensusRate)}
          sub={words.consensusRate.sub}
          chart={consensusSpark(stats.weeks)}
          footer={[
            { label: words.consensusRate.footer, value: format.number(totals.consensusRounds) },
          ]}
        />
      </div>
    </>
  )
}
