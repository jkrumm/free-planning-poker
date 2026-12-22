import { expect, test } from 'bun:test'
import figures from '../data/figures.json'
import {
  agreementByVoters,
  fibonacciShares,
  guidePeriod,
  withGuideFigures,
} from './guide-figures.ts'

test('every figure token of the text is filled, an unknown one is refused by name', () => {
  const filled = withGuideFigures('{{rounds}} rounds, {{agree-7}}, {{median}} s')
  expect(filled).not.toContain('{{')
  expect(filled).toContain(agreementByVoters[3]!.text)
  expect(() => withGuideFigures('{{no-such-figure}}')).toThrow('no-such-figure')
})

test('a deck token is filled with the cards of the deck', () => {
  expect(withGuideFigures('{{deck-fibonacci}}')).toBe('1, 2, 3, 5, 8, 13, 21')
  expect(withGuideFigures('{{deck-t-shirt}}')).toBe('XS, S, M, L, XL, XXL')
})

test('the charts hold every group of voters and the seven numbers of the Fibonacci deck', () => {
  expect(agreementByVoters).toHaveLength(5)
  expect(fibonacciShares.map((card) => card.label)).toEqual(['1', '2', '3', '5', '8', '13', '21'])
})

test('the period is the one figures.json was counted over', () => {
  expect(JSON.stringify(figures)).toContain('2026-11-30')
  expect(guidePeriod.text).toBe('Dec 1, 2025 to Nov 30, 2026')
})
