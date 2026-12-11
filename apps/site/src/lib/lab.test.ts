import { describe, expect, test } from 'bun:test'
import { labPaths } from './lab.ts'

describe('the lab challengers', () => {
  test('a production build has no path under /lab', () => {
    expect(labPaths('production')).toEqual([])
  })

  test('the beta build has challenger A at /lab/a and challenger B at /lab/b', () => {
    expect(labPaths('beta')).toContainEqual({ params: { variant: 'a' } })
    expect(labPaths('beta')).toContainEqual({ params: { variant: 'b' } })
  })
})
