/**
 * Two decks to pick as they are, each one family of emoji on the Fibonacci numbers, small to large. On the wire each is
 * a `custom` deck, so no protocol knows them; the room's settings and the landing page read them from here. An entry of
 * its own (`@fpp/room-core/themed-decks`): `/types` loads before the first seat, and nobody needs these by then.
 */
import { type Deck, parseDeck } from './decks.ts'

export const THEMED_DECK_IDS = ['fruit', 'animals'] as const
export type ThemedDeckId = (typeof THEMED_DECK_IDS)[number]

const themedDeck = (cards: Readonly<Record<string, number>>): Deck => {
  const deck = parseDeck({
    id: 'custom',
    cards: Object.entries(cards).map(([label, value]) => ({ label, value })),
  })
  if (deck === undefined) throw new Error('invalid themed deck')
  return deck
}

export const THEMED_DECKS: Readonly<Record<ThemedDeckId, Deck>> = {
  fruit: themedDeck({ '🫐': 1, '🍒': 2, '🍎': 3, '🥥': 5, '🍍': 8, '🍉': 13 }),
  animals: themedDeck({ '🐭': 1, '🐰': 2, '🐶': 3, '🐴': 5, '🐘': 8, '🐋': 13 }),
}
