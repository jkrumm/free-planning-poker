import { describe, expect, test } from 'bun:test'
import { checkCap, JOURNEY_CAP, suiteSources } from './cap.ts'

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
}

const REFUSED = 'a title is a plain string, so no loop makes journeys'

describe('the cap on end-to-end journeys', () => {
  test('passes at the cap: hooks, annotations and comments count as none', () => {
    expect(checkCap(sources, 3)).toEqual({ exitCode: 0, lines: ['3 journeys, cap 3'] })
  })

  test('fails above the cap and names the file of each test counted', () => {
    expect(checkCap(sources, 2)).toEqual({
      exitCode: 1,
      lines: ['a.e2e.ts:1', 'a.e2e.ts:2', 'a.e2e.ts:8', '3 journeys, cap 2'],
    })
  })

  test('a template title fails, however far under the cap: a loop makes it', () => {
    const looped = 'for (const locale of LOCALES) {\n  test(`in ${locale}`, run)\n}'
    expect(checkCap({ 'b.e2e.ts': looped }, 12)).toEqual({
      exitCode: 1,
      lines: [`b.e2e.ts:2: ${REFUSED}`, '1 journeys, cap 12'],
    })
  })

  test('a title held in a variable fails the same way, through test.fail and test.only too', () => {
    const source = 'test(name, run)\ntest.fail(name, run)\ntest.only(name, run)'
    expect(checkCap({ 'c.e2e.ts': source }, 12).lines).toEqual([
      `c.e2e.ts:1: ${REFUSED}`,
      `c.e2e.ts:2: ${REFUSED}`,
      `c.e2e.ts:3: ${REFUSED}`,
      '3 journeys, cap 12',
    ])
  })

  test('test.fail and test.only with a title open a test', () => {
    const source = "test.fail('known', run)\ntest.only('alone', run)\n  test.fail()"
    expect(checkCap({ 'd.e2e.ts': source }, 2).lines).toEqual(['2 journeys, cap 2'])
  })

  test('the suite holds at most 12 journeys and none a loop makes', async () => {
    expect(JOURNEY_CAP).toBeLessThanOrEqual(12)
    const { exitCode, lines } = checkCap(await suiteSources(), JOURNEY_CAP)
    expect(exitCode, lines.join('\n')).toBe(0)
  })
})
