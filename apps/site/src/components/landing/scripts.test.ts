/**
 * The result section's replay (scripts.ts): a shot plays it at the recorded times, so its pace is these numbers.
 */
import { describe, expect, test } from 'bun:test'
import { landing } from '../../strings.landing.en.ts'
import { resultScript } from './scripts.ts'

const does = (action: 'vote' | 'reveal') =>
  resultScript(landing.demo).steps.filter((step) => step.actions.some((one) => one.do === action))

describe('the result section’s round', () => {
  test('the votes follow each other at the pace of a real room', () => {
    const votes = does('vote')
    expect(votes).toHaveLength(9)
    expect(votes.filter((step) => step.after > 130)).toEqual([])
  })

  test('the reveal waits 400 ms after the last vote', () => {
    expect(does('reveal').map((step) => step.after)).toEqual([400])
  })
})
