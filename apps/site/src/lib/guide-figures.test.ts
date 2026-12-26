import { expect, test } from 'bun:test'
import { agreementByVoters, fibonacciShares, withGuideFigures } from './guide-figures.ts'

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
