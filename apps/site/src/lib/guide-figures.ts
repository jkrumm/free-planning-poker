/**
 * Our own figures in the guide and the posts, read from src/data/figures.json at build and never typed: the Markdown names one as
 * `{{agree-7}}`, and the page, its Markdown twin and the reading time fill it in through `withGuideFigures`. A deck's cards are filled in the
 * same way, `{{deck-t-shirt}}`, from the decks the rooms use.
 */
import { createFormat } from 'basalt-ui'
import { BUILT_IN_DECK_IDS, DECKS, type BuiltInDeckId } from '@fpp/room-core/types'
import { dataStrings } from '../strings.data.en.ts'
import { cellOf, durationText, figureOf, figures, type PublishedCell } from './data-figures.ts'

type Span = (from: string, to: string) => string
const toSpan: Span = (from, to) => `${from} to ${to}`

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

const all = published('consensus', 'all')

/** The cards of a deck as the text lists them. */
export const deckLine = (id: BuiltInDeckId): string =>
  DECKS[id].cards.map((card) => card.label).join(', ')

/**
 * Our figures as the guide prints them in one language: rounds in which everybody picked the same card, by how many
 * voted, each Fibonacci card's share of the votes, the counts, the period and the Markdown's tokens. `voters` and
 * `period` join the two ends of a span in that language.
 */
export function figuresIn(locale: string, { voters = toSpan, period = toSpan } = {}) {
  const format = createFormat({ locale, timeZone: 'UTC' })
  const percent = (share: number) => format.percent(share, { maximumFractionDigits: 0 })
  const agreementByVoters: readonly Share[] = ['2', '3-4', '5-6', '7-9', '10+'].map((size) => {
    const cell = published('consensus-by-voters', size)
    const share = valueOf(cell) / cell.count
    const [from = '', to] = size.split('-')
    return { label: to === undefined ? from : voters(from, to), share, text: percent(share) }
  })
  /** The share of the votes each card of the Fibonacci deck got, in the deck's order. */
  const fibonacciShares: readonly Share[] = DECKS.fibonacci.cards.map(({ label }) => {
    const cell = published('cards', label, 'fibonacci')
    const share = cell.count / cell.total
    return { label, share, text: percent(share) }
  })
  /** How many votes the shares of the Fibonacci deck count. */
  const fibonacciVotes = format.number(published('cards', '3', 'fibonacci').total)
  const countedRounds = format.number(all.count)
  /** The days the figures cover, as the page prints them beside each. */
  const [first = '', last = ''] = [figures.period.from, figures.period.to].map((day) =>
    format.date(day as `${number}-${number}-${number}`),
  )
  const guidePeriod = {
    from: figures.period.from,
    to: figures.period.to,
    text: period(first, last),
  }
  const tokens: Readonly<Record<string, string>> = {
    ...Object.fromEntries(BUILT_IN_DECK_IDS.map((id) => [`deck-${id}`, deckLine(id)])),
    median: format.number(valueOf(published('duration', 'median'))),
    rounds: countedRounds,
    'agree-7': percent(
      valueOf(published('consensus-by-voters', '7-9')) /
        published('consensus-by-voters', '7-9').count,
    ),
  }
  /** The text with every `{{name}}` replaced by its figure; a name this module does not know fails the build. */
  const withGuideFigures = (text: string): string =>
    text.replace(/\{\{([\w-]+)\}\}/g, (_, name: string) => {
      const figure = tokens[name]
      if (figure === undefined) throw new Error(`the guide names an unknown figure {{${name}}}`)
      return figure
    })
  return {
    percent,
    agreementByVoters,
    fibonacciShares,
    fibonacciVotes,
    countedRounds,
    guidePeriod,
    withGuideFigures,
  }
}

export const {
  agreementByVoters,
  fibonacciShares,
  fibonacciVotes,
  countedRounds,
  guidePeriod,
  withGuideFigures,
} = figuresIn('en')

/** The words of a round's duration in one language: the two units and a name for each band. */
export type DurationWords = {
  readonly minutes: string
  readonly seconds: string
  readonly bands: Readonly<Record<string, string>>
}

/**
 * From the start of a round to its reveal, as a post prints it in one language: the quartiles, how many rounds they
 * count, and the share of those rounds in each band of length.
 */
export function durationIn(locale: string, words: DurationWords) {
  const format = createFormat({ locale, timeZone: 'UTC' })
  const secondsAt = (cell: string) => durationText(valueOf(published('duration', cell)), words)
  const shares: readonly Share[] = Object.keys(dataStrings.duration.bands).map((id) => {
    const name = words.bands[id]
    if (name === undefined) throw new Error(`no words for the duration band ${id}`)
    const label = name.charAt(0).toUpperCase() + name.slice(1)
    const cell = published('duration-bands', id)
    const share = cell.count / cell.total
    return { label, share, text: format.percent(share, { maximumFractionDigits: 0 }) }
  })
  return {
    duration: {
      p25: secondsAt('p25'),
      median: secondsAt('median'),
      p75: secondsAt('p75'),
      rounds: format.number(published('duration', 'median').count),
    },
    durationShares: shares,
  }
}

export const { duration, durationShares } = durationIn('en', dataStrings.duration)
