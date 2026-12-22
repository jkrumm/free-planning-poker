import type { BoxSlot } from 'basalt-ui'
import { Sparkline } from 'basalt-ui/charts'
import { StatCard } from 'basalt-ui/cards'
import { statsStrings as words } from '../../strings.stats.en.ts'
import type { Stats } from './contract.ts'
import { useStats } from './live.ts'
import { format, peaksByDay, percent, tablesPeaks, topFigures, weekChange } from './model.ts'
import { ReadAt } from './read-at.tsx'
import './stats.css'

export type FiguresSnapshot = Pick<
  Stats,
  'computedAt' | 'totals' | 'consensusRate' | 'tablesOpen' | 'tablesOpenByDay' | 'weekOverWeek'
>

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

type Fact = { label: string; value: string }

/** The footer of a card: at most two facts, the ones the answer has. */
function footerOf(facts: (Fact | undefined)[]): [Fact] | [Fact, Fact] | undefined {
  const [first, second] = facts.filter((fact) => fact !== undefined)
  if (first === undefined) return undefined
  return second === undefined ? [first] : [first, second]
}

const count = (value: number | undefined): string | undefined =>
  value === undefined ? undefined : format.number(value)

/**
 * The top of the dashboard: the time of the figures beside the page's heading, then this week's votes, new users and
 * rounds and the most tables at once, each against last week's same working days, and the consensus rate.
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
  const days = stats.tablesOpenByDay
  // One point draws no line.
  const drawn = days.length > 1
  const peaks = tablesPeaks(days, stats.computedAt, weekOverWeek.workingDays, stats.tablesOpen)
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
            if (key === 'tablesOpen') {
              const delta = weekChange(peaks.current, peaks.previous)
              return (
                <StatCard
                  key={key}
                  headingLevel={2}
                  title={words.tablesOpen.text}
                  value={format.number(peaks.current)}
                  {...(delta !== undefined && {
                    delta: { value: delta, polarity: 'up-good', label: words.comparison.change },
                  })}
                  {...(drawn && {
                    chart: tablesSpark(days),
                    // Low, so the cards beside it are not stretched over empty space.
                    height: 32,
                  })}
                  footer={[
                    { label: words.tablesOpen.footer, value: format.number(stats.tablesOpen) },
                  ]}
                />
              )
            }
            // A snapshot from before new users has neither figure, and the card reads as a dash until the live
            // figures arrive; new users have no all-time total in the answer, so their footer is last week's alone.
            const current = weekOverWeek.current[key]
            const previous = weekOverWeek.previous[key]
            const delta = weekChange(current, previous)
            const sameDays = count(previous)
            // All time, the votes card counts everybody at the table and says so; an older answer has votes only.
            const estimates = key === 'votes' ? totals.estimates : undefined
            const footer = footerOf([
              sameDays === undefined ? undefined : { label: words.sameDays, value: sameDays },
              key === 'estimatorsNew'
                ? undefined
                : estimates === undefined
                  ? { label: words.allTime, value: format.number(totals[key]) }
                  : { label: words.estimates.allTime, value: format.number(estimates) },
            ])
            return (
              <StatCard
                key={key}
                headingLevel={2}
                title={words[key].text}
                value={current === undefined ? null : format.number(current)}
                {...(delta !== undefined && {
                  delta: { value: delta, polarity: 'up-good', label: words.comparison.change },
                })}
                {...(estimates !== undefined && {
                  sub: words.estimates.counted,
                  subLines: 3 as const,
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
          footer={[
            { label: words.consensusRate.footer, value: format.number(totals.consensusRounds) },
          ]}
        />
      </div>
    </>
  )
}
