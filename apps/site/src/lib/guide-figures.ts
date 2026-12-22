/**
 * Our own figures in the guide and the posts, read from src/data/figures.json at build and never typed: the Markdown names one as
 * `{{agree-7}}`, and the page, its Markdown twin and the reading time fill it in through `withGuideFigures`. A deck's cards are filled in the
 * same way, `{{deck-t-shirt}}`, from the decks the rooms use.
 */
import { createFormat } from 'basalt-ui'
import { BUILT_IN_DECK_IDS, DECKS, type BuiltInDeckId } from '@fpp/room-core/types'
import { cellOf, figureOf, figures, type PublishedCell } from './data-figures.ts'

const format = createFormat({ locale: 'en', timeZone: 'UTC' })
const percent = (share: number) => format.percent(share, { maximumFractionDigits: 0 })

const published = (id: string, cell: string, series = ''): PublishedCell => {
  const found = cellOf(figureOf(id), cell, series)
  if (found === undefined) throw new Error(`figures.json: ${id} holds no published cell ${cell}`)
  return found
}
const valueOf = (cell: PublishedCell): number => {
  if (cell.value === undefined) throw new Error(`figures.json: the cell ${cell.cell} has no value`)
  return cell.value
}

export type Share = { readonly label: string; readonly share: number; readonly text: string }

/** Rounds in which everybody picked the same card, by how many voted. */
export const agreementByVoters: readonly Share[] = ['2', '3-4', '5-6', '7-9', '10+'].map((size) => {
  const cell = published('consensus-by-voters', size)
  const share = valueOf(cell) / cell.count
  return { label: size.replace('-', ' to '), share, text: percent(share) }
})

/** The share of the votes each card of the Fibonacci deck got, in the deck's order. */
export const fibonacciShares: readonly Share[] = DECKS.fibonacci.cards.map(({ label }) => {
  const cell = published('cards', label, 'fibonacci')
  const share = cell.count / cell.total
  return { label, share, text: percent(share) }
})

const all = published('consensus', 'all')

/** How many votes the shares of the Fibonacci deck count. */
export const fibonacciVotes = format.number(published('cards', '3', 'fibonacci').total)
export const countedRounds = format.number(all.count)

/** A duration as the text prints it: "28 seconds", "3 minutes 55 seconds". */
const lengthOf = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60)
  const rest = `${seconds % 60} seconds`
  return minutes === 0 ? rest : `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ${rest}`
}
const secondsAt = (cell: string) => lengthOf(valueOf(published('duration', cell)))

/** From the start of a round to its reveal: the quartiles, and how many rounds they count. */
export const duration = {
  p25: secondsAt('p25'),
  median: secondsAt('median'),
  p75: secondsAt('p75'),
  rounds: format.number(published('duration', 'median').count),
}

const bandNames = {
  'under-30s': 'Under 30 seconds',
  '30s-1m': '30 seconds to 1 minute',
  '1m-2m': '1 to 2 minutes',
  '2m-5m': '2 to 5 minutes',
  '5m-15m': '5 to 15 minutes',
  '15m-1h': '15 minutes to 1 hour',
} as const

/** The share of the timed rounds in each band of length. */
export const durationShares: readonly Share[] = Object.entries(bandNames).map(([id, label]) => {
  const cell = published('duration-bands', id)
  const share = cell.count / cell.total
  return { label, share, text: percent(share) }
})

/** The days the figures cover, as the page prints them beside each. */
export const guidePeriod = {
  from: figures.period.from,
  to: figures.period.to,
  text: [figures.period.from, figures.period.to]
    .map((day) => format.date(day as `${number}-${number}-${number}`))
    .join(' to '),
}

/** The cards of a deck as the text lists them. */
export const deckLine = (id: BuiltInDeckId): string =>
  DECKS[id].cards.map((card) => card.label).join(', ')

const tokens: Readonly<Record<string, string>> = {
  ...Object.fromEntries(BUILT_IN_DECK_IDS.map((id) => [`deck-${id}`, deckLine(id)])),
  median: format.number(valueOf(published('duration', 'median'))),
  rounds: countedRounds,
  'agree-7': agreementByVoters[3]!.text,
}

/** The text with every `{{name}}` replaced by its figure; a name this module does not know fails the build. */
export const withGuideFigures = (text: string): string =>
  text.replace(/\{\{([\w-]+)\}\}/g, (_, name: string) => {
    const figure = tokens[name]
    if (figure === undefined) throw new Error(`the guide names an unknown figure {{${name}}}`)
    return figure
  })
