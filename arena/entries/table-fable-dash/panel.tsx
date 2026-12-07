/**
 * The result as an insight panel, after the one v1 had. Four stat cards lead with the spread: the spread and the
 * agreement (a meter), then the card the room is offered and the votes with their distribution in small bars; once
 * the view holds two revealed rounds, spread and agreement stand against the earlier round as a trend. Under them a
 * compact table says who voted what. On a narrow box the table stands alone, the spread and the agreement in its head.
 */
import type { BoxSlot } from 'basalt-ui'
import { DataPanel, StatCell, StatGroup } from 'basalt-ui/cards'
import { MiniBars, Sparkline } from 'basalt-ui/charts'
import { spreadOf, type PanelProps } from './result.ts'
import { Plain, useFormats, useVoters, votersHeight, votersIn } from './voters.tsx'
import styles from './panel.module.css'

type Points = readonly { readonly value: number; readonly label: string }[]

/** The cards' chart slots, made outside the panel so no component is declared while it renders. */
const barsOf =
  (
    points: Points,
    highlight: number,
    sentence: string,
    /** While the reveal plays: when each bar grows, in ms after it mounts. */
    delays: readonly (number | undefined)[] | null,
  ): BoxSlot =>
  (box) => (
    <MiniBars
      height={box.height}
      points={points}
      highlight={highlight}
      sentence={sentence}
      enterDelay={delays === null ? undefined : (_, nth) => delays[nth]}
    />
  )

const trendOf =
  (points: Points, sentence: string): BoxSlot =>
  (box) => <Sparkline height={box.height} points={points} sentence={sentence} />

export function ResultPanel(props: PanelProps) {
  const { result, messages, place, delayOf } = props
  const words = messages.result
  const { list, either, percent, number } = useFormats(messages.locale)
  const table = useVoters({
    result,
    messages,
    decided: props.decided,
    compact: place === 'under',
    delayOf,
  })
  if (words === undefined) return <Plain result={result} messages={messages} />

  const { top, figures, history, suggested, candidates } = result
  const full = result.revealed
  const spread = spreadOf(result, words)
  const agreement = percent.format(figures.agreement)
  // A trend needs two rounds: the earlier ones, then this one as the last point.
  const trend = full && history.length > 1
  const before = trend ? history.at(-2) : undefined
  const points = (read: (round: (typeof history)[number]) => number) =>
    history.map((round) => ({ value: read(round), label: messages.round(round.no) }))
  const median = result.median === null ? null : number.format(result.median)
  const average =
    result.average === null ? undefined : messages.average(number.format(result.average))

  if (place === 'under')
    return (
      <div className={styles.column}>
        <div>
          <DataPanel
            title={words.whoVotedWhat}
            subtitle={
              full && spread.value !== null
                ? list.format([
                    spread.value,
                    words.reads({ figure: words.agreement, value: agreement }),
                  ])
                : undefined
            }
            bodySize={{ height: votersHeight(result) }}
            body={votersIn(table)}
          />
        </div>
      </div>
    )
  return (
    <div className={styles.column}>
      <StatGroup variant="cards" label={words.title}>
        <StatCell
          title={words.spread}
          value={full ? spread.value : null}
          sub={full ? spread.sub : undefined}
          delta={
            before === undefined
              ? undefined
              : {
                  value: number.format(figures.apart - before.apart),
                  polarity: 'up-bad',
                  label: messages.round(before.no),
                }
          }
          chart={
            trend
              ? trendOf(
                  points((round) => round.apart),
                  words.perRound(words.spread),
                )
              : undefined
          }
        />
        <StatCell
          title={words.agreement}
          value={full ? agreement : null}
          sub={
            full && top !== null
              ? words.agreementOn({ count: top.count, total: result.voters, label: top.label })
              : undefined
          }
          delta={
            before === undefined
              ? undefined
              : {
                  value: percent.format(figures.agreement - before.agreement),
                  polarity: 'up-good',
                  label: messages.round(before.no),
                }
          }
          meter={
            trend || !full
              ? undefined
              : {
                  sentence: words.reads({ figure: words.agreement, value: agreement }),
                  value: Math.round(figures.agreement * 100),
                  max: 100,
                  format: () => '',
                }
          }
          chart={
            trend
              ? trendOf(
                  points((round) => Math.round(round.agreement * 100)),
                  words.perRound(words.agreement),
                )
              : undefined
          }
        />
        {suggested === null ? (
          <StatCell
            title={words.median}
            value={full ? median : null}
            sub={full ? average : undefined}
          />
        ) : (
          <StatCell
            title={words.suggested}
            value={full ? either.format(candidates.map((card) => card.label)) : null}
            sub={full && median !== null ? messages.median(median) : undefined}
          />
        )}
        <StatCell
          title={words.votes}
          value={result.cast}
          sub={full && suggested !== null ? average : undefined}
          chart={
            result.groups.length > 1
              ? barsOf(
                  result.groups.map((group) => ({ value: group.count, label: group.label })),
                  Math.max(
                    0,
                    result.groups.findIndex((group) => group === top),
                  ),
                  words.votesPerCard,
                  delayOf === null ? null : result.groups.map((group) => delayOf(group.label)),
                )
              : undefined
          }
        />
      </StatGroup>
      <div>
        <DataPanel
          title={words.whoVotedWhat}
          bodySize={{ height: votersHeight(result) }}
          body={votersIn(table)}
        />
      </div>
    </div>
  )
}
