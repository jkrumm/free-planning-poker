/**
 * Our own figures in the guide, read from src/data/figures.json at build and never typed: the Markdown names one as
 * `{{agree-7}}`, and the page, its Markdown twin and the reading time fill it in through `withGuideFigures`.
 */
import { createFormat } from 'basalt-ui'
import { DECKS } from '@fpp/room-core/types'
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

/** The days the figures cover, as the page prints them beside each. */
export const guidePeriod = {
  from: figures.period.from,
  to: figures.period.to,
  text: [figures.period.from, figures.period.to]
    .map((day) => format.date(day as `${number}-${number}-${number}`))
    .join(' to '),
}

const tokens: Readonly<Record<string, string>> = {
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
