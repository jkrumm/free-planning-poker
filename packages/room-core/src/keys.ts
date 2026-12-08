/**
 * Which card typed keys name: a number card by its own digits (5 is the 5, 1 then 3 is the 13), the abstain card by Q
 * and the break card by C. A label that is no run of digits has no key, so a deck of letters is not keyed. How long a
 * further digit is waited for is the app's timer; the number is here.
 */
import { ABSTAIN, BREAK, type Card, type Deck, SPECIAL_CARDS } from './decks.ts'

/** How long after a digit the next one of the same value may follow. */
export const KEY_CHAIN_MS = 600

const DIGITS = /^\d+$/

/** The keys that type a card, or none. */
export function keyOf(card: Card): string | undefined {
  if (card.label === ABSTAIN.label) return 'Q'
  if (card.label === BREAK.label) return 'C'
  return DIGITS.test(card.label) ? card.label : undefined
}

/** The card the typed keys name, if any, and whether a further key could still name a longer one. */
export function cardForKeys(
  deck: Deck,
  keys: string,
): { readonly card: Card | undefined; readonly more: boolean } {
  const typed = keys.toUpperCase()
  const keyed = [...deck.cards, ...SPECIAL_CARDS].map((card) => ({ card, key: keyOf(card) }))
  return {
    card: keyed.find((entry) => entry.key === typed)?.card,
    more:
      typed !== '' &&
      keyed.some(({ key }) => key !== undefined && key !== typed && key.startsWith(typed)),
  }
}
