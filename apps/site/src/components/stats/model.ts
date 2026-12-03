/**
 * What the islands draw, read from the answer and nothing else: every number here is one the answer holds, or a share of
 * two it holds.
 */
import { createFormat } from 'basalt-ui'
import { DECKS, SPECIAL_CARDS, type BuiltInDeckId } from '@fpp/room-core/types'
import type { Stats } from './contract.ts'
import { statsStrings as words } from '../../strings.stats.en.ts'

export const format = createFormat({ locale: 'en', timeZone: 'UTC' })

/** `3 Dec 2026, 02:40 UTC` in the locale's order: the time the shown figures were read. */
export function readAt(computedAt: string): string {
  // Date and a 24-hour clock joined here: the connector and the day period of a combined format differ between the
  // ICU of the build and the browser's, and a hydrated island must print what the build printed.
  const at = new Date(computedAt)
  return `${format.date(at)}, ${format.time(at, { hourCycle: 'h23' })} ${words.utc}`
}

export function percent(fraction: number): string {
  return format.percent(fraction, { maximumFractionDigits: 0 })
}

/** The change a card prints, or undefined when the previous week had nothing to compare with. */
export function change(fraction: number | null): string | undefined {
  return fraction === null
    ? undefined
    : format.percent(fraction, { signed: true, maximumFractionDigits: 0 })
}

/** The share of each week's rounds that ended in consensus; a week without rounds is a gap, never a zero. */
export function consensusByWeek(weeks: Stats['weeks']) {
  return weeks.map((week) => ({
    value: week.rounds === 0 ? null : week.consensus / week.rounds,
    label: format.date(week.week as `${number}-${number}-${number}`),
  }))
}

export function peaksByDay(days: Stats['tablesOpenByDay']) {
  return days.map(({ day, peak }) => ({
    value: peak,
    label: format.date(day as `${number}-${number}-${number}`),
  }))
}

export type CardVotes = { label: string; votes: number }
export type DeckVotes = { deck: string; text: string; cards: CardVotes[] }

const cardOrder = (deck: string): readonly string[] =>
  [...(DECKS[deck as BuiltInDeckId]?.cards ?? []), ...SPECIAL_CARDS].map((card) => card.label)

/** One group per built-in deck that has votes, in the room's order of decks, its cards in the deck's own order. */
export function votesByDeck(cards: Stats['cards']): DeckVotes[] {
  return Object.keys(DECKS).flatMap((deck) => {
    const order = cardOrder(deck)
    const own = cards
      .filter((card) => card.deck === deck)
      .toSorted((a, b) => order.indexOf(a.label) - order.indexOf(b.label))
    return own.length === 0
      ? []
      : [
          {
            deck,
            text: words.decks[deck] ?? deck,
            cards: own.map(({ label, votes }) => ({ label, votes })),
          },
        ]
  })
}
