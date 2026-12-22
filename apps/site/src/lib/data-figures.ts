/**
 * The figures file of /data (`src/data/figures.json`, written by `make data-figures`: apps/api/src/jobs/data-figures),
 * as the page reads it. The parse fails the build on a file the page cannot print.
 */
import { z } from 'astro/zod'
import raw from '../data/figures.json'
import { dataStrings } from '../strings.data.en.ts'

const cellSchema = z.union([
  z.object({ series: z.string(), cell: z.string(), suppressed: z.literal(true) }),
  z.object({
    series: z.string(),
    cell: z.string(),
    count: z.number(),
    total: z.number(),
    rooms: z.number(),
    value: z.number().optional(),
  }),
])

const day = z.iso.date()
const spanSchema = z.object({ from: day, to: day })

const figureSchema = z.object({
  id: z.string(),
  query: z.string(),
  sha256: z.string(),
  measure: z.enum(['rate', 'share', 'value', 'count']),
  span: spanSchema,
  cells: z.array(cellSchema),
})

const fileSchema = z.object({
  version: z.literal(1),
  generatedOn: day,
  period: spanSchema,
  minimum: z.object({ count: z.number(), rooms: z.number() }),
  figures: z.array(figureSchema),
})

export type FiguresFile = z.infer<typeof fileSchema>
export type Figure = z.infer<typeof figureSchema>
export type Cell = z.infer<typeof cellSchema>
export type PublishedCell = Extract<Cell, { count: number }>

export const figures: FiguresFile = fileSchema.parse(raw)

/** The figure of a query. A page asking for one the file does not hold is a build error. */
export function figureOf(id: string, file: FiguresFile = figures): Figure {
  const figure = file.figures.find((entry) => entry.id === id)
  if (figure === undefined) throw new Error(`src/data/figures.json holds no figure ${id}`)
  return figure
}

/** A cell with numbers, or undefined: under the minimum, or nothing was counted in it. */
export function cellOf(figure: Figure, cell: string, series = ''): PublishedCell | undefined {
  const found = figure.cells.find((entry) => entry.cell === cell && entry.series === series)
  return found === undefined || 'suppressed' in found ? undefined : found
}

/** The total the published cells of a figure's series share. */
export function totalOf(figure: Figure, series = ''): number | undefined {
  const published = figure.cells.filter((entry): entry is PublishedCell => 'count' in entry)
  return published.find((entry) => entry.series === series)?.total
}

/** A duration as /data and the posts print it: "28 s", "2 min", "3 min 55 s". */
export function durationText(
  seconds: number,
  units: { readonly minutes: string; readonly seconds: string } = dataStrings.duration,
): string {
  const { minutes, seconds: unit } = units
  const whole = Math.floor(seconds / 60)
  const rest = seconds % 60
  if (whole === 0) return `${rest} ${unit}`
  return rest === 0 ? `${whole} ${minutes}` : `${whole} ${minutes} ${rest} ${unit}`
}
