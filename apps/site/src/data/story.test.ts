/** Each figure of /how-it-is-built is in the file it names, word for word, and each source it links exists. */
import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { claims, sources, story, type Evidence, type Figure } from './story.ts'

const ROOT = join(import.meta.dir, '..', '..', '..', '..')
const text = (file: string) => readFileSync(join(ROOT, file), 'utf8')
const figures = Object.entries(story as Record<string, Figure>)
const said = Object.entries({ ...story, ...claims } as Record<string, Evidence>)

describe('the figures of /how-it-is-built', () => {
  test('are numbers', () => {
    for (const [name, figure] of figures) expect(Number.isFinite(figure.value), name).toBe(true)
  })

  test.each(said)('%s is in its evidence', (_name, figure) => {
    const file = text(figure.file)
    expect(figure.says.length).toBeGreaterThan(0)
    for (const says of figure.says) expect(file).toContain(says)
  })

  test('the votes are the sum of the runs, and none of the runs missed one', () => {
    const counted = story.votes.says.map((row) => {
      const found = / (\d+) of ([\d,]+) \|$/.exec(row)
      return { missing: Number(found?.[1]), votes: Number(found?.[2]?.replace(',', '')) }
    })
    expect(counted.reduce((sum, run) => sum + run.votes, 0)).toBe(story.votes.value)
    expect(counted.reduce((sum, run) => sum + run.missing, 0)).toBe(story.missing.value)
    expect(counted).toHaveLength(story.swaps.value)
  })

  // A value that is not a sum stands in one of its quotes, as the file writes it: 5,010, 137 or 3,477 ms for 3.5 s.
  test.each([
    'fullRoom',
    'fullRoomSeats',
    'sockets',
    'missed',
    'limit',
    'bun',
    'elysia',
    'effect',
    'burst',
    'bakeRuns',
    'pairedRuns',
    'pairedWins',
    'nightly',
    'found',
    'unsaved',
  ] as const)('%s prints the number its evidence holds', (name) => {
    const { value, says } = story[name]
    expect(says.join(' ').replaceAll(',', '')).toContain(String(value))
  })

  test('the wait is the lowest and the highest median of the runs, in seconds', () => {
    // The medians of "Resume p50" in load.md, and of the two runs of 2026-12-03.
    const medians = [4_300, 4_636, 5_622, 5_034, 4_390, 4_709, 3_477]
    const file = text(story.waitFrom.file).replaceAll(',', '')
    for (const median of medians) expect(file).toContain(String(median))
    const seconds = medians.map((ms) => Math.round(ms / 100) / 10)
    expect([Math.min(...seconds), Math.max(...seconds)]).toEqual([
      story.waitFrom.value,
      story.waitTo.value,
    ])
  })

  test.each(Object.values(sources))('%s exists', (path) => {
    expect(existsSync(join(ROOT, path))).toBe(true)
  })
})
