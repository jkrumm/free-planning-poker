/**
 * What the room's three size budgets count (docs/v9/evidence/budgets.md). The static entry is the shell's module script
 * and every chunk it preloads: a language's catalogue, a route and a table load on demand and are not part of it. To the
 * first seat is everything a joined room asks for before it draws one: the entry, the room's route (which holds the
 * feature registry), the table's route, the table and one language's catalogues, each with the chunks it imports statically. Read by
 * apps/room/.size-limit.js; `make size-room` is the gate.
 */

/** kB are thousands, as Vite and size-limit print them (docs/v9/ENGINEERING.md, Targets). */
export const ENTRY_LIMIT = '180 kB'
export const FIRST_SEAT_LIMIT = '300 kB'
export const NAME_FIELD_LIMIT = '200 kB'

/** Vite's build manifest, as far as it is read: a source or shared chunk, its file and its static imports. */
export type Manifest = Readonly<
  Record<string, { readonly file: string; readonly imports?: readonly string[] }>
>

/** What is imported on demand on the way to the first seat, by manifest key. */
const FIRST_SEAT_ROOTS = [
  'index.html',
  'src/routes/room.$slug.tsx?tsr-split=component',
  'src/routes/room.$slug.index.tsx?tsr-split=component',
  'src/shell/room-shell.tsx',
  'src/shell/table-stage.tsx',
  '../../packages/table/src/entry.tsx',
]

/** What is asked for on the way to the name field of a room's link: the entry and the two route chunks of the address. */
const NAME_FIELD_ROOTS = [
  'index.html',
  'src/routes/room.$slug.tsx?tsr-split=component',
  'src/routes/room.$slug.index.tsx?tsr-split=component',
]

/** The files the shell loads at once: its module script and the chunks it preloads. */
export function entryFiles(shell: string): string[] {
  const names = [
    ...shell.matchAll(/<(?:script|link)[^>]*(?:src|href)="\/_room\/([^"]+\.js)"/g),
  ].map((match) => match[1] as string)
  return [...new Set(names)]
}

/** The files of these roots and of the English catalogue, with every chunk each imports statically. */
function filesFrom(manifest: Manifest, roots: readonly string[]): string[] {
  const catalogues = Object.keys(manifest).filter((key) => key === 'src/catalogues/en.ts')
  if (catalogues.length === 0) throw new Error('the build names no English catalogue')
  const waiting = [...roots, ...catalogues]
  const seen = new Set<string>()
  const files = new Set<string>()
  for (let key = waiting.pop(); key !== undefined; key = waiting.pop()) {
    if (seen.has(key)) continue
    seen.add(key)
    const chunk = manifest[key]
    if (chunk === undefined) throw new Error(`the build names no chunk ${key}`)
    if (chunk.file.endsWith('.js')) files.add(chunk.file)
    waiting.push(...(chunk.imports ?? []))
  }
  return [...files].toSorted()
}

/**
 * The files requested before the first seat. A root the build no longer names throws, so a move cannot shrink what is
 * measured; English stands for the one language a person loads. A new `import()` that runs before the first seat gets a
 * line in `FIRST_SEAT_ROOTS`.
 */
export const firstSeatFiles = (manifest: Manifest): string[] =>
  filesFrom(manifest, FIRST_SEAT_ROOTS)

/** The files requested before a room link's name field, which hold neither the room's frame nor the table. */
export function nameFieldFiles(manifest: Manifest): string[] {
  const files = filesFrom(manifest, NAME_FIELD_ROOTS)
  const late = [
    'src/shell/room-shell.tsx',
    'src/shell/table-stage.tsx',
    '../../packages/table/src/entry.tsx',
  ]
  for (const key of late)
    if (files.includes(manifest[key]?.file ?? ''))
      throw new Error(`${key} loads before the name field`)
  return files
}
