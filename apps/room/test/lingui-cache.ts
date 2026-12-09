/**
 * A disk cache for what `lingui-bun.ts` compiles, addressed by everything the result depends on, so an entry is
 * never stale and nothing has to clear it. Workers of one run write the same entry at once: each writes a file of
 * its own and renames it into place.
 */
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const digest = (parts: readonly string[]): string =>
  new Bun.CryptoHasher('sha256').update(JSON.stringify(parts)).digest('hex')

/** One key for the files that decide how the compiler behaves. */
export const toolchainKey = (files: readonly string[]): string =>
  digest(files.map((file) => readFileSync(file, 'utf8')))

/** The kept result for `inputs`, else what `compile` returns, which is kept for the next global. */
export async function cached(
  directory: string,
  inputs: readonly string[],
  compile: () => Promise<string>,
): Promise<string> {
  const entry = join(directory, `${digest(inputs)}.js`)
  const kept = Bun.file(entry)
  if (await kept.exists()) return kept.text()
  const result = await compile()
  mkdirSync(directory, { recursive: true })
  const draft = `${entry}.${process.pid}`
  writeFileSync(draft, result)
  renameSync(draft, entry)
  return result
}
