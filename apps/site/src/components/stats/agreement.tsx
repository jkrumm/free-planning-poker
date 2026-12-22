import type { BoxSlot } from 'basalt-ui'
import { Bars, ChartCard } from 'basalt-ui/charts'
import type { StatsWords } from '../../strings.stats.en.ts'
import type { Stats } from './contract.ts'
import { Island, type IslandProps } from './island.tsx'
import { useStats } from './live.ts'
import {
  distanceShares,
  fill,
  formatFor,
  percent,
  tableShares,
  votesByDeck,
  withinOneCard,
  type CardVotes,
  type DeckVotes,
  type DistanceShare,
  type TableShare,
} from './model.ts'
import { estimatesColor } from './series.ts'
import './stats.css'

export type AgreementSnapshot = Pick<Stats, 'computedAt' | 'agreement' | 'cards'>

type Words = StatsWords['agreement']

/** Room over the highest bar for its value. */
const headroom = { floor: 0, pad: 0.2 }

/** The chart slots are made outside the island so no component is declared while it renders. */
const distanceChart =
  (shares: DistanceShare[], words: Words, locale: string): BoxSlot =>
  (box) => {
    const share = (value: number) => percent(value, formatFor(locale))
    return (
      <Bars
        height={box.height}
        label={`${words.text}: ${words.sub}`}
        summary={shares
          .map((row) => `${words.distances[row.apart]}: ${share(row.share)}`)
          .join('; ')}
        data={shares}
        x={{ value: (row: DistanceShare) => words.distances[row.apart] }}
        y={{ format: share, domain: headroom }}
        series={[
          {
            mark: 'bar',
            key: 'share',
            label: words.share,
            color: estimatesColor,
            // The two bars the title's figure adds up stand out.
            opacity: (row: DistanceShare) => (row.apart === '0' || row.apart === '1' ? 1 : 0.45),
            y: (row: DistanceShare) => row.share,
            format: share,
            values: true,
          },
        ]}
      />
    )
  }

/** `3-4` with the dash of a range. */
const sizeOf = (row: TableShare) => row.voters.replace('-', '–')

const tableChart =
  (shares: TableShare[], words: Words, locale: string): BoxSlot =>
  (box) => {
    const share = (value: number) => percent(value, formatFor(locale))
    return (
      <Bars
        height={box.height}
        label={`${words.sizeText}: ${words.sizeSub}`}
        summary={`${words.voters}: ${shares
          .map((row) => `${sizeOf(row)}: ${share(row.share)}`)
          .join('; ')}`}
        data={shares}
        x={{ value: sizeOf, title: words.voters }}
        y={{ format: share, domain: headroom }}
        series={[
          {
            mark: 'bar',
            key: 'share',
            label: words.share,
            color: estimatesColor,
            y: (row: TableShare) => row.share,
            format: share,
            values: true,
          },
        ]}
      />
    )
  }

const cardsChart =
  (deck: DeckVotes, title: string, words: Words, locale: string): BoxSlot =>
  (box) => {
    const f = formatFor(locale)
    return (
      <Bars
        height={box.height}
        label={title}
        // The votes of every card as text, for a screen reader and for a page read without the drawing.
        summary={deck.cards
          .map((card) => `${card.label}: ${f.number(card.votes)}, ${percent(card.share, f)}`)
          .join('; ')}
        data={deck.cards}
        x={{ value: (row: CardVotes) => row.label }}
        y={{ domain: headroom }}
        series={[
          {
            mark: 'bar',
            key: 'votes',
            label: words.votes,
            color: estimatesColor,
            y: (row: CardVotes) => row.votes,
            format: (value: number) => f.number(value),
            values: (_: number, row: CardVotes) => percent(row.share, f),
          },
        ]}
      />
    )
  }

/** How teams estimate: how far apart a round ends, how that changes with the size of the table, and which cards are played. */
export function Agreement({
  snapshot,
  locale,
  words,
}: IslandProps<Words> & { snapshot: AgreementSnapshot }) {
  const stats = useStats(snapshot)
  const f = formatFor(locale)
  const distances = distanceShares(stats.agreement)
  const sizes = tableShares(stats.agreement)
  const within = withinOneCard(distances)
  const decks = votesByDeck(stats.cards)
  const none = { cause: words.empty }
  return (
    <Island locale={locale} name="agreement">
      <div className="grid grid-cols-1 gap-4" data-stats-grid="pair">
        <ChartCard
          headingLevel={2}
          title={words.text}
          subtitle={words.sub}
          empty={distances.length === 0 ? none : null}
          figure={{ label: words.within, value: within === null ? null : percent(within, f) }}
          chart={distanceChart(distances, words, locale)}
        />
        <ChartCard
          headingLevel={2}
          title={words.sizeText}
          subtitle={words.sizeSub}
          empty={sizes.length === 0 ? none : null}
          chart={tableChart(sizes, words, locale)}
        />
      </div>
      <div
        className="grid grid-cols-1 gap-4"
        {...(decks.length > 1 && { 'data-stats-grid': 'pair' })}
      >
        {decks.map((deck) => {
          const name = words.decks[deck.deck as keyof Words['decks']] ?? deck.deck
          const title = fill(words.cards, { deck: name })
          return (
            <ChartCard
              key={deck.deck}
              headingLevel={2}
              title={title}
              subtitle={words.cardsSub}
              height="short"
              chart={cardsChart(deck, title, words, locale)}
            />
          )
        })}
      </div>
    </Island>
  )
}
