import { describe, expect, test } from 'bun:test'
import { parseLcov, underFloor } from './coverage-floor.ts'

const lcov = [
  'TN:',
  'SF:src/full.ts',
  'FNF:2',
  'FNH:2',
  'LF:10',
  'LH:10',
  'end_of_record',
  'TN:',
  'SF:src/thin.ts',
  'FNF:4',
  'FNH:1',
  'LF:20',
  'LH:2',
  'end_of_record',
  'SF:src/types-only.ts',
  'FNF:0',
  'FNH:0',
  'LF:5',
  'LH:5',
  'end_of_record',
  '',
].join('\n')

describe('coverage floor', () => {
  test('reads the line and function ratios of each file', () => {
    expect(parseLcov(lcov)).toEqual([
      { file: 'src/full.ts', lines: 1, functions: 1 },
      { file: 'src/thin.ts', lines: 0.1, functions: 0.25 },
      { file: 'src/types-only.ts', lines: 1, functions: 1 },
    ])
  })

  test('names the file whose lines are under the floor, and no other', () => {
    expect(underFloor(parseLcov(lcov), { lines: 0.2, functions: 0 }).map((f) => f.file)).toEqual([
      'src/thin.ts',
    ])
  })

  test('names the file whose functions are under the floor', () => {
    expect(underFloor(parseLcov(lcov), { lines: 0, functions: 0.5 }).map((f) => f.file)).toEqual([
      'src/thin.ts',
    ])
  })
})

const bunfig = Bun.TOML.parse(await Bun.file(new URL('../bunfig.toml', import.meta.url)).text())

describe('bunfig.toml', () => {
  // Bun ignores a key it does not know, so a typo would drop the floor without a word.
  test('keeps the text and lcov reporters and a floor for lines and functions', () => {
    expect(bunfig).toHaveProperty('test.coverageReporter', ['text', 'lcov'])
    expect(bunfig).toHaveProperty('test.coverageThreshold', {
      lines: expect.any(Number),
      functions: expect.any(Number),
    })
  })
})
