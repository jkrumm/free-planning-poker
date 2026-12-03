import { describe, expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cellOf, figureOf, type FiguresFile, figures, totalOf } from './data-figures.ts'
import { modifiedOn } from './modified-on.ts'

const root = join(import.meta.dir, '..', '..', '..', '..')
const sha256 = (path: string) =>
  new Bun.CryptoHasher('sha256').update(readFileSync(join(root, path))).digest('hex')

// make data-figures' own fixture output, read as a file: the site imports nothing of the API.
const fixture = JSON.parse(
  readFileSync(join(root, 'apps/api/test/data-figures/figures.json'), 'utf8'),
) as FiguresFile

describe('the figures of /data', () => {
  test('every figure names a query file that exists and is the one that ran', () => {
    expect(figures.figures.length).toBeGreaterThan(0)
    for (const figure of figures.figures) {
      expect({ query: figure.query, exists: existsSync(join(root, figure.query)) }).toEqual({
        query: figure.query,
        exists: true,
      })
      expect({ query: figure.query, sha256: sha256(figure.query) }).toEqual({
        query: figure.query,
        sha256: figure.sha256,
      })
    }
  })

  test.each([
    ['the page', figures],
    ['the fixture', fixture],
  ])('no figure of %s rests on a cell below the minimum', (_name, file) => {
    // The floor itself is recorded in the file; it may be raised there, never lowered unnoticed.
    expect(file.minimum.count).toBeGreaterThanOrEqual(100)
    expect(file.minimum.rooms).toBeGreaterThanOrEqual(10)
    const below = file.figures.flatMap((figure) =>
      figure.cells.flatMap((cell) =>
        'count' in cell && (cell.count < file.minimum.count || cell.rooms < file.minimum.rooms)
          ? [`${figure.id} ${cell.series} ${cell.cell}`]
          : [],
      ),
    )
    expect(below).toEqual([])
    const leaking = file.figures.flatMap((figure) =>
      figure.cells.filter((cell) => 'suppressed' in cell && Object.keys(cell).length !== 3),
    )
    expect(leaking).toEqual([])
  })

  test.each([
    ['the page', figures],
    ['the fixture', fixture],
  ])('no hidden cell of %s can be had back by subtraction', (_name, file) => {
    // Every figure but the two single-cell ones splits a total into cells.
    const partitions = file.figures.filter((one) => !['consensus', 'duration'].includes(one.id))
    const recoverable = partitions.flatMap((figure) => {
      return [...new Set(figure.cells.map((cell) => cell.series))].flatMap((series) => {
        const own = figure.cells.filter((cell) => cell.series === series)
        const shown = own.flatMap((cell) => ('count' in cell ? [cell] : []))
        const total = shown[0]?.total
        if (total === undefined || shown.length === own.length) return []
        const rest = total - shown.reduce((sum, cell) => sum + cell.count, 0)
        return own.length - shown.length >= 2 && rest >= file.minimum.count
          ? []
          : [`${figure.id} ${series}: ${rest} left over`]
      })
    })
    expect(recoverable).toEqual([])
  })

  test('a cell under the minimum reads as absent, and a series keeps its total', () => {
    const file = fixture
    const byVoters = figureOf('consensus-by-voters', file)
    expect(cellOf(byVoters, '10+')).toBeUndefined()
    expect(cellOf(byVoters, '3-4')?.value).toBe(0)
    expect(totalOf(byVoters)).toBe(745)
    expect(() => figureOf('nothing', file)).toThrow()
  })

  test('the page was modified when the figures were computed, never before its entry', () => {
    const entry = new Date('2026-12-03T00:00:00Z')
    expect(modifiedOn(entry, '2027-12-01').toISOString()).toBe('2027-12-01T00:00:00.000Z')
    expect(modifiedOn(entry, '2026-01-01')).toEqual(entry)
  })
})
