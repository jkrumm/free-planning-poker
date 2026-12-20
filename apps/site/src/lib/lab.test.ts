import { describe, expect, test } from 'bun:test'
import { labPaths } from './lab.ts'

describe('the lab slots', () => {
  test('a production build has no path under /lab', () => {
    expect(labPaths('production')).toEqual([])
  })

  test('the beta build has the three slots at /lab/calm, /lab/mix and /lab/play', () => {
    expect(labPaths('beta').map((path) => path.params.variant)).toEqual(['calm', 'mix', 'play'])
  })
})
