/**
 * A passage of the repository's own source, read at build time, so the code challenger A prints is the code that runs.
 * A marker that is gone fails the build rather than printing a stale copy. Build time only: it reads files.
 */
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

/** The repository root, found upwards from where the process runs (`apps/site` for a build, the root for `bun test`). */
function repositoryRoot(): string {
  for (let dir = process.cwd(); ; dir = dirname(dir)) {
    if (existsSync(join(dir, 'packages/room-core/package.json'))) return dir
    if (dirname(dir) === dir) throw new Error('no packages/room-core above the working directory')
  }
}

export type Passage = { readonly from: string; readonly lines: number }

/** The lines of a file from the first line holding `from`, `lines` of them, with their common indent removed. */
export function passage(path: string, { from, lines }: Passage): string[] {
  const text = readFileSync(join(repositoryRoot(), path), 'utf8').split('\n')
  const start = text.findIndex((line) => line.includes(from))
  if (start < 0) throw new Error(`${path}: no line holds "${from}"`)
  const taken = text.slice(start, start + lines)
  const indent = Math.min(
    ...taken
      .filter((line) => line.trim() !== '')
      .map((line) => line.length - line.trimStart().length),
  )
  return taken.map((line) => line.slice(indent))
}
