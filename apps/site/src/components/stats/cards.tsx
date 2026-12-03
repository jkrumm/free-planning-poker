import type { BoxSlot } from 'basalt-ui'
import { Bars, ChartCard } from 'basalt-ui/charts'
import { statsStrings as words } from '../../strings.stats.en.ts'
import type { Stats } from './contract.ts'
import { useStats } from './live.ts'
import { format, votesByDeck, type CardVotes, type DeckVotes } from './model.ts'
import { ReadAt } from './read-at.tsx'
import { seriesColor } from './series.ts'

export type CardsSnapshot = Pick<Stats, 'computedAt' | 'cards'>

/** The card's chart slot, made outside the island so no component is declared while it renders. */
const cardsChart =
  (deck: DeckVotes): BoxSlot =>
  (box) => (
    <Bars
      height={box.height}
      label={`${words.cards.text}: ${deck.text}`}
      // The votes of every card as text, for a screen reader and for a page read without the drawing.
      summary={deck.cards.map((card) => `${card.label}: ${format.number(card.votes)}`).join('; ')}
      data={deck.cards}
      x={{ value: (row: CardVotes) => row.label }}
      series={[
        {
          mark: 'bar',
          key: 'votes',
          label: words.cards.series,
          color: seriesColor,
          y: (row: CardVotes) => row.votes,
        },
      ]}
    />
  )

export function Cards({ snapshot }: { snapshot: CardsSnapshot }) {
  const stats = useStats(snapshot)
  const decks = votesByDeck(stats.cards)
  return (
    <div className="@container flex flex-col gap-4" data-stats="cards">
      {decks.length === 0 && <p>{words.noRounds}</p>}
      <div className="grid grid-cols-1 gap-4 @regular:grid-cols-2">
        {decks.map((deck) => (
          <ChartCard
            key={deck.deck}
            title={deck.text}
            subtitle={words.cards.text}
            chart={cardsChart(deck)}
          />
        ))}
      </div>
      <ReadAt computedAt={stats.computedAt} />
    </div>
  )
}
