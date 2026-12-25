import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseTopicLine } from '../src/paste.ts'
import { SentTopicSchema } from '../src/protocol/schema.ts'

type Case = { case: string; line: string; topic: unknown }
const CASES: Case[] = JSON.parse(
  readFileSync(join(import.meta.dir, '..', 'fixtures', 'paste.json'), 'utf8'),
)

describe('paste parser fixtures', () => {
  test.each(CASES)('$case', ({ line, topic }) => {
    expect(parseTopicLine(line) ?? null).toEqual(topic as never)
  })

  test('the fixtures hold a key, a link of Jira, Linear, GitHub and Azure DevOps, and plain text', () => {
    const sources = CASES.map(
      (c) => (c.topic as { ref?: { source: string | null } } | null)?.ref?.source,
    )
    for (const source of ['jira', 'linear', 'github', 'azure-devops'])
      expect(sources).toContain(source)
    expect(CASES.some((c) => c.case === 'a leading ticket key')).toBe(true)
    expect(CASES.some((c) => c.case === 'plain text')).toBe(true)
  })
})

describe('parseTopicLine', () => {
  test('a title is cut at 300 UTF-16 units, the unit of the schema, never inside a character', () => {
    expect(parseTopicLine('x'.repeat(400))?.title).toHaveLength(300)
    const emoji = parseTopicLine('🎉'.repeat(200))?.title ?? ''
    expect(emoji.length).toBe(300)
    expect(SentTopicSchema.safeParse({ title: emoji, url: null, ref: null }).success).toBe(true)
  })
})
