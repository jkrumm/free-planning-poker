import { describe, expect, test } from 'bun:test'
import { labPaths } from './lab.ts'

describe('the lab challengers', () => {
  test('a production build has no path under /lab', () => {
    expect(labPaths('production')).toEqual([])
  })

  test('the beta build has challenger B at /lab/b', () => {
    expect(labPaths('beta')).toContainEqual({ params: { variant: 'b' } })
  })
})
