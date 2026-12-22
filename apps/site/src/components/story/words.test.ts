/** What a sentence of /how-it-is-built says about its figure is what the figure was measured under (data/story.ts). */
import { describe, expect, test } from 'bun:test'
import { story as figures } from '../../data/story.ts'
import { strings } from '../../strings.en.ts'
import { story as words } from '../../strings.story.en.ts'
import { sourceUrl } from './source-url.ts'
import { figureText, filled } from './words.ts'

const limit = (mark: string) => {
  const item = words.limits.items.find((one) => one.mark === mark)
  if (item === undefined) throw new Error(`no limit ${mark}`)
  return filled(item.text)
}

describe('the sentences of /how-it-is-built', () => {
  test('137 ms are messages outside the swap, not the length of a swap', () => {
    expect(figures.missed.says.join(' ')).toContain('p99 outside the handoff')
    expect(limit('{missed}')).toContain('outside the swap')
    expect(limit('{missed}')).not.toContain('swaps took')
  })

  test('93 ms are full rooms with no swap', () => {
    expect(limit('{fullRoom}')).toContain('no swap')
  })

  test('the votes are those of three rounds, of which the swap fell into the second', () => {
    expect(filled(words.lead)).toContain('three rounds')
    expect(filled(words.lead)).toContain('the second')
  })

  test('the virtual machine is the load tests’, and no time is the live server’s', () => {
    const text = limit('0')
    expect(text).toContain('load tests ran on a virtual machine')
    expect(text).toContain('live server')
    expect(JSON.stringify(words)).not.toMatch(/every time on this page comes/i)
  })

  test('a count stands as a number or as a word, and an unknown name fails', () => {
    expect(filled('{swaps:word}, {spoiled:Word}, {votes}, {found}')).toBe(
      'seven, Three, 105,030, 2035',
    )
    expect(figureText('found')).toBe('2035')
    expect(() => filled('{nothing}')).toThrow('no figure {nothing}')
  })

  test('a source stands under the repository the header links', () => {
    expect(sourceUrl('AGENTS.md')).toBe(`${strings.repository.href}/blob/master/AGENTS.md`)
    expect(sourceUrl('packages/room-core/src/sim')).toBe(
      `${strings.repository.href}/tree/master/packages/room-core/src/sim`,
    )
  })
})
