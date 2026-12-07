import { expect, test } from 'bun:test'
import { insightFigures } from './insights.ts'
import { INSIGHTS_TOPICS } from './scripts.ts'

test('the seeded room decides every topic, and the figures add up', () => {
  const figures = insightFigures()
  expect(figures.wins.reduce((sum, win) => sum + win.value, 0)).toBe(INSIGHTS_TOPICS)
  expect(figures.rounds).toBeGreaterThanOrEqual(INSIGHTS_TOPICS)
  expect(figures.agreed).toBeGreaterThan(0)
  expect(figures.agreed).toBeLessThan(figures.rounds)
})

test('one seed gives one set of figures', () => {
  expect(insightFigures()).toEqual(insightFigures())
  expect(insightFigures(1)).not.toEqual(insightFigures())
})
