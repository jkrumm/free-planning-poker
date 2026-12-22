/**
 * A whole baseline update starts from the committed baselines and rewrites only the ones that differ, so a baseline whose
 * case is gone would stay. Each screenshot case leaves its file name in `seen` (paths.ts, `markBaseline`); this deletes
 * the rest. A run that recorded nothing deletes nothing.
 */
import { existsSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

export function pruneBaselines(baselines: string, seen: string): string[] {
  const names = new Set(existsSync(seen) ? readdirSync(seen) : [])
  if (names.size === 0) return []
  const orphans = readdirSync(baselines).filter((file) => !names.has(file))
  for (const file of orphans) rmSync(join(baselines, file))
  return orphans
}
