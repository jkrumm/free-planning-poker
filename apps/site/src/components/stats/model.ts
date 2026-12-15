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

/** The cards of the dashboard's top row, in order: the three counted for this week, then the tables open now. */
export const topFigures = ['votes', 'estimatorsNew', 'rounds', 'tablesOpen'] as const

const DAY_MS = 86_400_000

/**
 * A change against last week is printed only with a week of data behind it: three working days of this week, and rounds
 * in a week that started two or more weeks before it. `weeks` is oldest first, the current one last.
 */
export function showsChange(weeks: Stats['weeks'], workingDays: number): boolean {
  const current = weeks.at(-1)
  if (current === undefined || workingDays < 3) return false
  const newest = Date.parse(current.week) - 14 * DAY_MS
  return weeks.some((week) => week.rounds > 0 && Date.parse(week.week) <= newest)
}

/**
 * The share of each week's rounds that ended in consensus, from the first week with a round, so the line spans its box;
 * a later week without rounds is a gap, never a zero.
 */
export function consensusByWeek(weeks: Stats['weeks']) {
  const first = Math.max(
    0,
    weeks.findIndex((week) => week.rounds > 0),
  )
  return weeks.slice(first).map((week) => ({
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

/**
 * One group per built-in deck that has votes, in the room's order of decks. It lists every card of the deck in the deck's
 * own order, with 0 votes where the answer has none, and a special card only when the answer has it.
 */
export function votesByDeck(cards: Stats['cards']): DeckVotes[] {
  return (Object.keys(DECKS) as BuiltInDeckId[]).flatMap((deck) => {
    const votes = new Map(
      cards.filter((card) => card.deck === deck).map((card) => [card.label, card.votes]),
    )
    if (votes.size === 0) return []
    const estimates = DECKS[deck].cards.map((card) => card.label)
    const order = [...estimates, ...SPECIAL_CARDS.map((card) => card.label)]
    return [
      {
        deck,
        text: words.decks[deck] ?? deck,
        cards: [...new Set([...estimates, ...votes.keys()])]
          .toSorted((a, b) => order.indexOf(a) - order.indexOf(b))
          .map((label) => ({ label, votes: votes.get(label) ?? 0 })),
      },
    ]
  })
}
