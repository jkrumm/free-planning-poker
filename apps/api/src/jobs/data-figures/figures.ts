/**
 * The yearly figures behind the page /data (docs/v9/UX.md, The marketing site): which query answers which figure, the
 * period, the minimum cell and what a rerun changed. Pure; `command.ts` reads the database.
 */
import { addDays } from '../../core/stat-calendar.ts'

/**
 * A cell is published only if it counts this many rounds (votes, for a card) from this many rooms. One team estimating
 * daily reveals a few thousand rounds a year at most, so the floor on rooms is what keeps a cell from describing it.
 */
export const MINIMUM = { count: 100, rooms: 10 } as const

/** How a cell's headline number reads: a share of the cell, a share of the series, the value itself, or the count. */
export type Measure = 'rate' | 'share' | 'value' | 'count'

export type FigureSpec = {
  readonly id: string
  readonly measure: Measure
  /** `period`: the query takes the period's two bounds. `record`: everything up to the period's end. */
  readonly span: 'period' | 'record'
  /** The cells of a series add up to a total, so a hidden cell must not be the only one (`publishSeries`). */
  readonly partition: boolean
}

/** Each figure is the query `queries/<id>.sql`. */
export const FIGURES: readonly FigureSpec[] = [
  { id: 'consensus', measure: 'rate', span: 'period', partition: false },
  { id: 'consensus-by-voters', measure: 'rate', span: 'period', partition: true },
  { id: 'cards', measure: 'share', span: 'period', partition: true },
  { id: 'duration', measure: 'value', span: 'period', partition: false },
  { id: 'duration-bands', measure: 'share', span: 'period', partition: true },
  { id: 'weekdays', measure: 'share', span: 'period', partition: true },
  { id: 'hours', measure: 'share', span: 'period', partition: true },
  { id: 'years', measure: 'count', span: 'record', partition: true },
]

export type QueryRow = {
  readonly series: string
  readonly cell: string
  readonly count: number
  readonly total: number
  readonly rooms: number
  readonly value: number | null
}

export type Cell =
  | (Omit<QueryRow, 'value'> & { readonly value?: number })
  | { readonly series: string; readonly cell: string; readonly suppressed: true }

export type Figure = {
  readonly id: string
  /** The file in the repository that computed it, and the SHA-256 of that file as it ran. */
  readonly query: string
  readonly sha256: string
  readonly measure: Measure
  /** Both days included. */
  readonly span: { readonly from: string; readonly to: string }
  readonly cells: readonly Cell[]
}

export type FiguresFile = {
  readonly version: 1
  readonly generatedOn: string
  readonly period: { readonly from: string; readonly to: string }
  readonly minimum: { readonly count: number; readonly rooms: number }
  readonly figures: readonly Figure[]
}

/** The twelve full calendar months before the month of `date`: `from` included, `until` the first day after. */
export function periodBefore(date: string): { from: string; to: string; until: string } {
  const until = `${date.slice(0, 7)}-01`
  const from = `${Number(date.slice(0, 4)) - 1}${until.slice(4)}`
  return { from, to: addDays(until, -1), until }
}

/** A cell under the minimum keeps its name and loses every number. */
export function publish(row: QueryRow): Cell {
  const { series, cell, count, total, rooms, value } = row
  if (count < MINIMUM.count || rooms < MINIMUM.rooms) return { series, cell, suppressed: true }
  return { series, cell, count, total, rooms, ...(value === null ? {} : { value }) }
}

/**
 * The cells of one figure as published. In a partition, a hidden cell could be had back by subtracting the shown ones
 * from the total, so wherever a series hides one, its smallest showable cell is hidden with it: subtraction then gives
 * only the sum of a group that holds a cell above both minimums.
 */
export function publishSeries(rows: readonly QueryRow[], partition: boolean): Cell[] {
  const cells = rows.map(publish)
  if (!partition) return cells
  const companions = new Set<Cell>()
  for (const series of new Set(cells.map((cell) => cell.series))) {
    const own = cells.filter((cell) => cell.series === series)
    if (!own.some((cell) => 'suppressed' in cell)) continue
    const [smallest] = own
      .flatMap((cell) => ('suppressed' in cell ? [] : [cell]))
      .toSorted((a, b) => a.count - b.count)
    if (smallest !== undefined) companions.add(smallest)
  }
  return cells.map((cell) =>
    companions.has(cell) ? { series: cell.series, cell: cell.cell, suppressed: true } : cell,
  )
}

const percent = (part: number, of: number) => `${((100 * part) / of).toFixed(1)} %`

function headline(measure: Measure, cell: Cell): string {
  if ('suppressed' in cell) return 'not shown'
  if (measure === 'rate') return `${percent(cell.value ?? 0, cell.count)} of ${cell.count}`
  if (measure === 'share') return `${percent(cell.count, cell.total)} (${cell.count})`
  if (measure === 'value') return String(cell.value)
  return String(cell.count)
}

/** One line per cell whose headline number differs from the previous file's, and per cell that came or went. */
export function changes(previous: FiguresFile, next: FiguresFile): string[] {
  const cellsOf = (file: FiguresFile) =>
    new Map(
      file.figures.flatMap((figure) =>
        figure.cells.map((cell) => {
          const key = [figure.id, cell.series, cell.cell].filter(Boolean).join(' ')
          return [key, headline(figure.measure, cell)] as const
        }),
      ),
    )
  const before = cellsOf(previous)
  const after = cellsOf(next)
  return [...new Set([...before.keys(), ...after.keys()])].flatMap((key) => {
    const was = before.get(key) ?? 'absent'
    const is = after.get(key) ?? 'absent'
    return was === is ? [] : [`${key}: ${was} -> ${is}`]
  })
}
