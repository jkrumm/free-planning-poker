import { parseDeck, SPECIAL_CARDS, type Deck } from '@fpp/room-core/types'

/** Why a typed deck is none; `entry` is the part that is wrong, where one is. */
export type DeckProblem =
  | { readonly reason: 'empty' | 'tooMany' }
  | { readonly reason: 'entry' | 'duplicate'; readonly entry: string }

export type DeckParse =
  | { readonly ok: true; readonly deck: Deck }
  | { readonly ok: false; readonly problem: DeckProblem }

const NUMBER = /^\d+(\.\d+)?$/
const HALF = '½'
/** The deck schema's limit (docs/v9/protocol.md, `room.setSettings`). */
export const MAX_CARDS = 20

const numberOf = (text: string): number | undefined => {
  if (text === HALF) return 0.5
  return NUMBER.test(text) ? Number(text) : undefined
}

/**
 * A custom deck as a person types it: cards separated by spaces, commas or semicolons, each a number (`5`, `0.5`,
 * `½`) or a name with its number (`S=2`). The cards are sorted by number. `?` and the break card are offered by every
 * deck beside its cards, so typing them adds nothing.
 */
export function parseCustomDeck(text: string): DeckParse {
  const cards: { label: string; value: number }[] = []
  for (const entry of text.split(/[\s,;]+/)) {
    if (entry === '' || SPECIAL_CARDS.some((special) => special.label === entry)) continue
    const at = entry.lastIndexOf('=')
    const label = at === -1 ? entry : entry.slice(0, at)
    const value = numberOf(at === -1 ? entry : entry.slice(at + 1))
    if (value === undefined || label.length < 1 || label.length > 8)
      return { ok: false, problem: { reason: 'entry', entry } }
    if (SPECIAL_CARDS.some((special) => special.label === label))
      return { ok: false, problem: { reason: 'entry', entry } }
    if (cards.some((card) => card.label === label || card.value === value))
      return { ok: false, problem: { reason: 'duplicate', entry } }
    cards.push({ label, value })
  }
  if (cards.length === 0) return { ok: false, problem: { reason: 'empty' } }
  if (cards.length > MAX_CARDS) return { ok: false, problem: { reason: 'tooMany' } }
  const deck = parseDeck({ id: 'custom', cards: cards.toSorted((a, b) => a.value - b.value) })
  // Everything the schema asks is checked above; a refusal here is the schema asking more.
  return deck === undefined
    ? { ok: false, problem: { reason: 'entry', entry: text.trim() } }
    : { ok: true, deck }
}

/** A deck's cards as `parseCustomDeck` reads them back. */
export const deckText = (deck: Deck): string =>
  deck.cards
    .map((card) =>
      numberOf(card.label) === card.value ? card.label : `${card.label}=${card.value}`,
    )
    .join(' ')
