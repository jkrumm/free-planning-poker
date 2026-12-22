import { describe, expect, test } from 'bun:test'
import { historyOrder } from './history-order.ts'

/** Each letter is a topic id. */
const order = (stored: string, queue: string) =>
  historyOrder({ stored: stored.split(''), queue: queue.split('') }).join('')

describe('the order of a history', () => {
  test('a topic the queue let go of keeps its place', () => {
    expect(order('Xy', 'y')).toBe('Xy')
    expect(order('aXbY', 'ab')).toBe('aXbY')
    expect(order('aXbY', 'abc')).toBe('aXbYc')
  })

  test('it stays put when its neighbour is moved away', () => {
    expect(order('qXab', 'abq')).toBe('Xabq')
    expect(order('aqXbc', 'abcq')).toBe('aXbcq')
  })

  test('the live topics stand in queue order, new ones included', () => {
    expect(order('abc', 'cabd')).toBe('cabd')
    expect(order('', 'ab')).toBe('ab')
    expect(order('XY', '')).toBe('XY')
  })
})
