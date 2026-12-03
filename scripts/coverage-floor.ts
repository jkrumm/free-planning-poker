/**
 * Names the files under the coverage floor of bunfig.toml. Bun fails a run whose file is under the floor but
 * prints no culprit; this reads the lcov file that run wrote (coverage/lcov.info) and lists each one.
 */
import { join } from 'node:path'

interface FileFigures {
  file: string
  lines: number
  functions: number
}

/** The per-file line and function ratios of an lcov file; a file without functions counts as fully covered. */
export function parseLcov(text: string): FileFigures[] {
  const files: FileFigures[] = []
  for (const record of text.split('end_of_record')) {
    const file = /^SF:(.+)$/m.exec(record)?.[1]
    if (file === undefined) continue
    files.push({
      file,
      lines: ratio(record, 'LH', 'LF'),
      functions: ratio(record, 'FNH', 'FNF'),
    })
  }
  return files
}

function ratio(record: string, hit: string, found: string): number {
  const total = Number(new RegExp(`^${found}:(\\d+)`, 'm').exec(record)?.[1] ?? 0)
  const covered = Number(new RegExp(`^${hit}:(\\d+)`, 'm').exec(record)?.[1] ?? 0)
  return total === 0 ? 1 : covered / total
}

/** The files whose line or function ratio is under its floor. */
export function underFloor(
  files: FileFigures[],
  floor: { lines: number; functions: number },
): FileFigures[] {
  return files.filter((f) => f.lines < floor.lines || f.functions < floor.functions)
}

function pct(value: number): string {
  return (value * 100).toFixed(2)
}

if (import.meta.main) {
  const root = join(import.meta.dir, '..')
  const bunfig = Bun.TOML.parse(await Bun.file(join(root, 'bunfig.toml')).text()) as {
    test?: { coverageThreshold?: { lines?: number; functions?: number } }
  }
  const floor = {
    lines: bunfig.test?.coverageThreshold?.lines ?? 0,
    functions: bunfig.test?.coverageThreshold?.functions ?? 0,
  }
  const lcov = Bun.file(join(root, 'coverage/lcov.info'))
  if (!(await lcov.exists())) {
    console.error(
      'coverage-floor: coverage/lcov.info is missing; the run did not get as far as writing it',
    )
    process.exit(1)
  }
  const under = underFloor(parseLcov(await lcov.text()), floor)
  for (const f of under) {
    console.error(
      `coverage floor: ${f.file} has ${pct(f.lines)}% of lines (floor ${pct(floor.lines)}%) and ${pct(f.functions)}% of functions (floor ${pct(floor.functions)}%)`,
    )
  }
  if (under.length === 0)
    console.error('coverage-floor: no file is under the floor; the run failed for another reason')
}
