import { describe, expect, test } from 'bun:test'
import { labPaths } from './lab.ts'

describe('the lab challengers', () => {
  test('a production build has no path under /lab', () => {
    expect(labPaths('production')).toEqual([])
  })

  test('the beta build has challengers A and B at /lab/a and /lab/b', () => {
    expect(labPaths('beta').map((path) => path.params.variant)).toEqual(['a', 'b'])
  })
})
