import { describe, expect, test } from 'bun:test'
import { readingMinutes } from './reading-time.ts'

const words = (count: number) => Array.from({ length: count }, () => 'word').join(' ')

describe('reading time', () => {
  test('200 words a minute, rounded up, at least one', () => {
    expect(readingMinutes('')).toBe(1)
    expect(readingMinutes(words(200))).toBe(1)
    expect(readingMinutes(words(201))).toBe(2)
    expect(readingMinutes(words(1000))).toBe(5)
  })

  test('Chinese characters at 400 a minute, beside the words around them', () => {
    expect(readingMinutes('估'.repeat(400))).toBe(1)
    expect(readingMinutes('估'.repeat(401))).toBe(2)
    expect(readingMinutes(`${'估，'.repeat(800)}${words(200)}`)).toBe(3)
  })

  test('counts what is read: no Markdown marks, no link addresses, no tags', () => {
    const marked =
      '## [word](https://example.com/a/b/c) - **word** <em class="x y">word</em> | --- |'
    expect(readingMinutes(Array.from({ length: 67 }, () => marked).join('\n'))).toBe(2)
    expect(readingMinutes(Array.from({ length: 66 }, () => marked).join('\n'))).toBe(1)
  })
})
