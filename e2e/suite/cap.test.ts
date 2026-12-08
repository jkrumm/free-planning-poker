import { describe, expect, test } from 'bun:test'
import { checkCap } from './cap.ts'

const sources = {
  'a.e2e.ts': [
    "test('one', async () => {})",
    'test(',
    "  'two, with its title on the next line',",
    '  async () => {})',
    "test.describe('a group', () => {",
    "  test.skip(mode === 'image', 'no door')",
    '  test.beforeEach(async () => {})',
    "  test('three', async () => {",
    '    test.setTimeout(1000)',
    "    await test.step('a step', async () => {})",
    '  })',
    '})',
    'test.afterEach(async () => {})',
    "// test('a comment', () => {})",
  ].join('\n'),
  'b.e2e.ts': [
    'for (const locale of LOCALES) {',
    '  test(`in ${locale}`, async () => {})',
    '}',
  ].join('\n'),
}

describe('the cap on end-to-end journeys', () => {
  test('passes at the cap: a template title counts as two, hooks and annotations as none', () => {
    expect(checkCap(sources, 5)).toEqual({ exitCode: 0, lines: ['5 journeys, cap 5'] })
  })

  test('fails above the cap and names the file of each test counted', () => {
    expect(checkCap(sources, 4)).toEqual({
      exitCode: 1,
      lines: [
        'a.e2e.ts:1',
        'a.e2e.ts:2',
        'a.e2e.ts:8',
        'b.e2e.ts:2 (counts as 2)',
        '5 journeys, cap 4',
      ],
    })
  })

  test('a title held in a variable counts as two, so a loop cannot hide journeys', () => {
    expect(checkCap({ 'c.e2e.ts': '  test(name, run)' }, 2).lines).toEqual(['2 journeys, cap 2'])
  })

  test('test.fail and test.only with a title open a test', () => {
    const source = "test.fail('known', run)\ntest.only('alone', run)\n  test.fail()"
    expect(checkCap({ 'd.e2e.ts': source }, 2).lines).toEqual(['2 journeys, cap 2'])
  })

  test('a variable title of test.fail and test.only counts as two', () => {
    const source = 'test.fail(name, run)\ntest.only(name, run)'
    expect(checkCap({ 'e.e2e.ts': source }, 4).lines).toEqual(['4 journeys, cap 4'])
  })
})
