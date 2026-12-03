import type { BoxSlot } from 'basalt-ui'
import { Sparkline } from 'basalt-ui/charts'
import { StatCard } from 'basalt-ui/cards'
import { statsStrings as words } from '../../strings.stats.en.ts'
import type { Stats, StatsSpan } from './contract.ts'
import { useStats } from './live.ts'
import { change, consensusByWeek, format, peaksByDay, percent } from './model.ts'
import { ReadAt } from './read-at.tsx'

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

const counted = ['rounds', 'votes', 'roomsCreated'] as const satisfies readonly (keyof StatsSpan)[]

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

/** The totals with this week against last week, the consensus rate and the tables open. */
export function Figures({ snapshot }: { snapshot: FiguresSnapshot }) {
  const stats = useStats(snapshot)
  const { totals, weekOverWeek } = stats
  // One point draws no line. With a line, the tables card sits beside the other card with a drawing, so the rooms
  // card takes a row of its own and no figure card is stretched to a drawing's height.
  const days = stats.tablesOpenByDay
  const drawn = days.length > 1
  const before = `${words.comparison.before} (${format.number(weekOverWeek.workingDays)} ${words.comparison.days}); ${words.comparison.after}`
  return (
    <div className="@container flex flex-col gap-4" data-stats="figures">
      <div className="grid grid-cols-1 gap-4 @regular:grid-cols-2">
        {counted.map((metric) => {
          const delta = change(weekOverWeek.change[metric])
          const card = (
            <StatCard
              key={metric}
              title={words[metric].text}
              value={format.number(totals[metric])}
              {...(delta !== undefined && {
                delta: { value: delta, polarity: 'up-good', label: words.comparison.change },
              })}
              footer={[
                {
                  label: words[metric].current,
                  value: format.number(weekOverWeek.current[metric]),
                },
                {
                  label: words[metric].previous,
                  value: format.number(weekOverWeek.previous[metric]),
                },
              ]}
            />
          )
          return metric === 'roomsCreated' && drawn ? (
            <div key={metric} className="@regular:col-span-2">
              {card}
            </div>
          ) : (
            card
          )
        })}
        <StatCard
          title={words.tablesOpen.text}
          value={format.number(stats.tablesOpen)}
          sub={words.tablesOpen.sub}
          {...(drawn && {
            chart: tablesSpark(days),
            footer: [
              {
                label: words.tablesOpen.footer,
                // The count of now may be ahead of the last sample, and is a peak too.
                value: format.number(Math.max(stats.tablesOpen, ...days.map((one) => one.peak))),
              },
            ],
          })}
        />
        {/* A card with a drawing takes the whole row unless the card beside it has one too. */}
        <div className={drawn ? undefined : '@regular:col-span-2'}>
          <StatCard
            title={words.consensusRate.text}
            value={stats.consensusRate === null ? null : percent(stats.consensusRate)}
            sub={words.consensusRate.sub}
            chart={consensusSpark(stats.weeks)}
            footer={[
              { label: words.consensusRate.footer, value: format.number(totals.consensusRounds) },
            ]}
          />
        </div>
      </div>
      <p className="text-sm text-muted-foreground">{before}</p>
      <ReadAt computedAt={stats.computedAt} />
    </div>
  )
}
