import { describe, expect, test } from 'bun:test'
import { passage } from './source.ts'
import { CODE_PASSAGES } from './passages.ts'

describe('the source challenger A prints', () => {
  test('each passage is found and ends where it should', () => {
    const [project, publish] = CODE_PASSAGES.map((one) => passage(one.path, one))
    expect(project?.[0]).toBe('votes: round.votes.map((vote) => ({')
    expect(project?.at(-1)).toBe('})),')
    expect(publish?.[0]).toBe('export function publish(event: DomainEvent): Event {')
    expect(publish?.at(-1)).toBe('}')
  })

  test('a marker that is gone fails', () => {
    expect(() =>
      passage('packages/room-core/src/project.ts', { from: 'no such line', lines: 1 }),
    ).toThrow()
  })
})
