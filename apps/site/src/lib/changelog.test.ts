import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { firstNotes, leadParagraphs, parseChangelog } from './changelog.ts'

const fixture = `# Changelog

Prose before the first release is skipped.

## [2.0.0](https://github.com/o/r/compare/1.0.0...2.0.0) (2026-02-01)

### Features

* **rooms:** add rooms ([abcdef1](https://github.com/o/r/commit/abcdef1234567))

### Bug Fixes

* fix timer, closes [#4](https://github.com/o/r/issues/4) ([1234567](https://github.com/o/r/commit/1234567890))

## 1.0.0 (2026-01-01)

### Features

* first release
`

describe('parseChangelog', () => {
  test('parses releases, sections and items, without their commit links, newest first', () => {
    expect(parseChangelog(fixture)).toEqual([
      {
        version: '2.0.0',
        date: '2026-02-01',
        compare: 'https://github.com/o/r/compare/1.0.0...2.0.0',
        lead: [],
        sections: [
          {
            title: 'Features',
            items: [{ text: 'rooms: add rooms' }],
          },
          {
            title: 'Bug Fixes',
            items: [{ text: 'fix timer, closes #4' }],
          },
        ],
      },
      {
        version: '1.0.0',
        date: '2026-01-01',
        lead: [],
        sections: [{ title: 'Features', items: [{ text: 'first release' }] }],
      },
    ])
  })

  test('a title after the day on a release heading is the release title', () => {
    const [linked, plain] = parseChangelog(
      '## [2.0.0](https://github.com/o/r/compare/1.0.0...2.0.0) (2026-02-01) — Rooms can be locked.\n\n## 1.0.0 (2026-01-01) — First cut.\n',
    )
    expect(linked).toMatchObject({ version: '2.0.0', title: 'Rooms can be locked.' })
    expect(plain).toMatchObject({ version: '1.0.0', title: 'First cut.' })
    const [untitled] = parseChangelog('## 1.0.0 (2026-01-01)\n')
    expect(untitled?.title).toBeUndefined()
  })

  test('prose before the first section is the lead, one paragraph per block; marks and link targets go', () => {
    const release = parseChangelog(
      '## 9.0.0 (2026-12-04)\nThe room is **new**:\nsee [the guide](https://example.com).\n\nRun `docker compose up`.\n\n\n### Added\n\n* A `timer`.\n',
    )[0]
    expect(release?.lead).toEqual(['The room is new: see the guide.', 'Run docker compose up.'])
    expect(release?.sections).toEqual([{ title: 'Added', items: [{ text: 'A timer.' }] }])
  })

  test('two commits with the same words are one item once their links are gone', () => {
    const [release] = parseChangelog(
      '## 9.0.0 (2026-12-04)\n### Added\n* A. ([abcdef1](https://example.com/1))\n* A. ([abcdef2](https://example.com/2))\n',
    )
    expect(release?.sections[0]?.items).toEqual([{ text: 'A.' }])
  })

  test('prose after a section, or an unknown heading, fails the parse and names its line', () => {
    const after = '## 9.0.0 (2026-12-04)\n### Added\n* A.\nsecond line of a fragment\n'
    expect(() => parseChangelog(after)).toThrow('CHANGELOG.md line 4: unrecognised line')
    expect(() => parseChangelog('## 9.0.0 (2026-12-04)\n#### How to move\n')).toThrow(
      'CHANGELOG.md line 2: unrecognised line',
    )
  })

  test('the repository CHANGELOG.md parses, its newest release has a version and a date, and 8.5.0 stays', () => {
    const releases = parseChangelog(
      readFileSync(new URL('../../../../CHANGELOG.md', import.meta.url), 'utf8'),
    )
    expect(releases[0]?.version).toMatch(/^\d+\.\d+\.\d+$/)
    expect(releases[0]?.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    const before = releases.find((release) => release.version === '8.5.0')
    expect(before?.sections[0]?.items[0]?.text).not.toContain('](')
  })

  test('a release heading whose compare link is not http(s) fails the parse with its line number', () => {
    const unsafe = '## [2.0.0](javascript:alert(1)) (2026-02-01)\n'
    expect(() => parseChangelog(unsafe)).toThrow(
      'CHANGELOG.md line 1: unrecognised release heading',
    )
  })

  test('a malformed release heading fails the parse and names its line', () => {
    const malformed =
      '## [2.0.0](https://example.com/compare) (2026-02-01)\n\n## 1.0 (2026-01-01)\n'
    expect(() => parseChangelog(malformed)).toThrow(
      'CHANGELOG.md line 3: unrecognised release heading',
    )
  })
})

describe('firstNotes', () => {
  const section = (title: string, ...texts: string[]) => ({
    title,
    items: texts.map((text) => ({ text })),
  })

  test('takes notes in order up to the limit, drops an emptied section and counts the rest', () => {
    const sections = [section('A', '1', '2'), section('B', '3', '4'), section('C', '5')]
    expect(firstNotes(sections, 3)).toEqual({
      sections: [section('A', '1', '2'), section('B', '3')],
      more: 2,
    })
    expect(firstNotes(sections, 12)).toEqual({ sections, more: 0 })
  })
})

describe('leadParagraphs', () => {
  test('is one paragraph per block, without the title line', () => {
    expect(
      leadParagraphs('# Rooms can be locked.\n\nThe room is **new**:\nrebuilt.\n\nSecond.\n'),
    ).toEqual(['The room is new: rebuilt.', 'Second.'])
  })
})
