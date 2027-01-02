import { describe, expect, test } from 'bun:test'
import * as fc from 'fast-check'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseCsv, topicsFromCsv } from '../src/csv.ts'
import { SentTopicSchema } from '../src/protocol/schema.ts'

const fixture = (name: string) =>
  readFileSync(join(import.meta.dir, '..', 'fixtures', 'csv', name), 'utf8')

function topicsOf(text: string) {
  const read = topicsFromCsv(text)
  if (!read.ok) throw new Error(read.reason)
  for (const topic of read.topics) expect(SentTopicSchema.safeParse(topic).success).toBe(true)
  return read.topics.map((topic) => [
    topic.title,
    topic.ref?.source ?? null,
    topic.ref?.key ?? null,
    topic.ref?.id ?? null,
    topic.url,
  ])
}

describe('the export of each tracker', () => {
  test('Jira: Summary, Issue key and Issue id', () => {
    expect(topicsOf(fixture('jira.csv'))).toEqual([
      ['Checkout redesign', 'jira', 'SHOP-123', '10042', null],
      ['Cart total ignores a voucher, sometimes', 'jira', 'SHOP-124', '10043', null],
      ['Rename the "express" button and its tracking event', 'jira', 'SHOP-130', '10050', null],
    ])
  })

  test('Linear: Title and ID', () => {
    expect(topicsOf(fixture('linear.csv'))).toEqual([
      ['Offline mode', 'linear', 'ENG-12', null, null],
      ['Dark mode for the settings, again', 'linear', 'ENG-14', null, null],
    ])
  })

  test('GitHub Projects: tab-separated, the reference from the link', () => {
    expect(topicsOf(fixture('github.tsv'))).toEqual([
      [
        'Add a health endpoint',
        'github',
        'example/shop#42',
        null,
        'https://github.com/example/shop/issues/42',
      ],
      [
        'Flaky login test',
        'github',
        'example/shop#57',
        null,
        'https://github.com/example/shop/pull/57',
      ],
      ['A draft without an issue', null, null, null, null],
    ])
  })

  test('Azure DevOps: ID, and the title of the row level', () => {
    expect(topicsOf(fixture('azure-devops.csv'))).toEqual([
      ['Guest checkout', 'azure-devops', '101', '101', null],
      ['Validate the address, server side', 'azure-devops', '102', '102', null],
    ])
  })

  test('a link column fills the site, and the columns win for key and id', () => {
    const text =
      'Summary;Issue key;Issue id;URL\nOne;SHOP-1;7;https://acme.atlassian.net/browse/SHOP-1\n'
    const read = topicsFromCsv(text)
    expect(read.ok && read.topics[0]?.ref).toEqual({
      source: 'jira',
      id: '7',
      key: 'SHOP-1',
      site: 'acme.atlassian.net',
    } as never)
  })
})

describe('parseCsv', () => {
  test('quoted fields keep delimiters, line breaks and doubled quotes', () => {
    expect(parseCsv('a,b\r\n"x, y","1\r\n2 ""three"""\r\n')).toEqual([
      ['a', 'b'],
      ['x, y', '1\r\n2 "three"'],
    ])
  })

  test('LF and CR line ends, a missing last one, empty lines and a byte order mark', () => {
    expect(parseCsv('\uFEFFa,b\n\n1,\r2,3')).toEqual([
      ['a', 'b'],
      ['1', ''],
      ['2', '3'],
    ])
  })

  test('generated fields with delimiters, quotes and line breaks read back as their rows', async () => {
    const field = fc.oneof(
      fc.string({ unit: 'grapheme' }),
      fc
        .array(fc.constantFrom(',', ';', '\t', '"', '\r', '\n', 'x', ' '))
        .map((chars) => chars.join('')),
    )
    const row = fc.record({
      fields: fc.array(field, { minLength: 1, maxLength: 4 }),
      eol: fc.constantFrom('\n', '\r\n', '\r'),
    })
    await fc.assert(
      fc.property(fc.array(row, { maxLength: 8 }), (rows) => {
        const quote = (value: string) => `"${value.replaceAll('"', '""')}"`
        const text = rows.map(({ fields, eol }) => fields.map(quote).join(',') + eol).join('')
        // An empty line is dropped; a row of one empty field is an empty line.
        const expected = rows
          .map(({ fields }) => fields)
          .filter((fields) => fields.length > 1 || fields[0] !== '')
        expect(parseCsv(text)).toEqual(expected)
      }),
      { numRuns: 300 },
    )
  })
})

describe('what is no export', () => {
  test('no title column', () => {
    expect(topicsFromCsv('name,size\nlog.txt,3\n')).toEqual({ ok: false, reason: 'no_title' })
  })

  test('nothing under the header, or nothing at all', () => {
    expect(topicsFromCsv('Title\n')).toEqual({ ok: false, reason: 'no_topics' })
    expect(topicsFromCsv('')).toEqual({ ok: false, reason: 'no_topics' })
  })

  test('a link that is none is dropped, a long title is cut', () => {
    const read = topicsFromCsv(`Title,URL\n${'x'.repeat(400)},javascript:alert(1)\n`)
    expect(read.ok && read.topics[0]?.url).toBeNull()
    expect(read.ok && read.topics[0]?.title).toHaveLength(300)
  })
})
