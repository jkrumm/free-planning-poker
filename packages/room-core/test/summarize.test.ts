import { describe, expect, test } from 'bun:test'
import { type Card, DECKS, SPECIAL_CARDS } from '../src/decks.ts'
import { summarize } from '../src/summarize.ts'

const deck = DECKS.fibonacci
const all: readonly Card[] = [...deck.cards, ...SPECIAL_CARDS]
const cardOf = (label: string): Card => all.find((card) => card.label === label)!

/** A revealed round: one entry per seat, `null` for a hidden card. */
const round = (labels: readonly (string | null)[], no = 7) => ({
  no,
  deck,
  votes: labels.map((label) => ({ card: label === null ? null : cardOf(label) })),
})

describe('summarize: the one consensus rule', () => {
  test('every played card is the same estimate: consensus', () => {
    const summary = summarize(round(['5', '5', '5']))
    expect(summary.consensus).toBe(true)
    expect(summary.outcome).toBe('consensus')
  })

  test('a ? or a break among the cards is no consensus; the estimates one place apart are near', () => {
    expect(summarize(round(['5', '5', '?'])).consensus).toBe(false)
    expect(summarize(round(['5', '5', '?'])).outcome).toBe('near')
    expect(summarize(round(['5', '5', '☕'])).consensus).toBe(false)
    expect(summarize(round(['5', '5', '☕'])).outcome).toBe('near')
  })

  test('two neighbouring cards are near, two cards apart are split', () => {
    expect(summarize(round(['5', '8'])).outcome).toBe('near')
    expect(summarize(round(['5', '13'])).outcome).toBe('split')
  })

  test('no estimate gives no outcome and no median', () => {
    const summary = summarize(round(['?', '☕']))
    expect(summary.outcome).toBeNull()
    expect(summary.median).toBeNull()
  })

  test('one vote is no consensus, however clear its estimate', () => {
    const summary = summarize(round(['5']))
    expect(summary.consensus).toBe(false)
    expect(summary.outcome).toBe('near')
  })

  test('a hidden card is not counted', () => {
    const summary = summarize(round(['5', null, '5']))
    expect(summary.voters).toBe(2)
    expect(summary.consensus).toBe(true)
  })

  test('a split offers the cards around the median and the average; the suggestion is the higher', () => {
    const summary = summarize(round(['3', '5', '5', '5', '8', '8', '13']))
    expect(summary.median).toBe(5)
    expect(summary.candidates.map((card) => card.label)).toEqual(['5', '8'])
    expect(summary.suggested?.label).toBe('8')
  })

  test('the ends are the lowest and highest card by place in the deck, and null without a card', () => {
    expect(summarize(round(['8', '3', null, '5'])).ends).toEqual({ low: '3', high: '8' })
    expect(summarize(round([null])).ends).toBeNull()
  })

  test('the figures: the round, its voters, the share of the most common card, the places between the ends', () => {
    const summary = summarize(round(['5', '5', '?'], 4))
    expect(summary.figures).toEqual({ no: 4, voters: 3, agreement: 2 / 3, apart: 0 })
  })
})
