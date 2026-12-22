import { encode } from 'uqr'

/** The quiet zone a reader needs round the code, in modules. */
export const QUIET = 4

/** A link as the squares of a QR code: the modules on a side, and which are dark, row by row. */
export function qrOf(text: string): { readonly size: number; readonly dark: readonly boolean[][] } {
  // `M` survives a smudged screen; the quiet zone is the drawing's.
  const { size, data } = encode(text, { ecc: 'M', border: 0 })
  return { size, dark: data }
}

/** The dark squares as one path, a run of neighbours one rectangle. */
export function qrPath(dark: readonly (readonly boolean[])[]): string {
  return dark
    .flatMap((row, y) => {
      const runs: string[] = []
      for (let x = 0; x < row.length; x += 1) {
        if (!row[x]) continue
        const from = x
        while (row[x + 1]) x += 1
        runs.push(`M${from} ${y}h${x - from + 1}v1H${from}z`)
      }
      return runs
    })
    .join('')
}
