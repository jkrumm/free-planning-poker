/**
 * Which render tests the unit tier of a local `make check-fast` runs. They are most of its time, and they read nothing but
 * the room app, the packages and the root's configuration: where no change reaches any of those, they cannot answer
 * otherwise than on `origin/master`, so they are left out; CI does so only on a pull request without lane `app`. Prints the
 * `bun test` flags that leave them out, or nothing, and nothing is what every doubt gets.
 *
 * Not `bun test --changed`: it does not follow an import into another package of the workspace, so a change in
 * `packages/room-core` ran no test of the room (Bun 1.4).
 */

/** The render tests: the room's features and shell, and the table. */
const RENDER_TESTS = ['apps/room/src/**', 'packages/table/src/**']

/** Prefixes of what those tests can read. */
const INPUTS = [
  'apps/room/',
  'packages/',
  'scripts/test-',
  'scripts/render-tests',
  'package.json',
  'bun.lock',
  'bunfig.toml',
  'tsconfig',
  'Makefile',
]

/** What those tests never read, under an input or not: prose, and the browser harness (`make ui-test`). */
const UNREAD = ['**/*.md', 'apps/room/test/ui/**'].map((pattern) => new Bun.Glob(pattern))

/** Whether a change of `files` leaves the render tests out; `null` is "git could not say". */
export function leaveOut(files: readonly string[] | null): boolean {
  if (files === null || files.length === 0) return false
  return !files.some(
    (file) =>
      INPUTS.some((input) => file.startsWith(input)) && !UNREAD.some((glob) => glob.match(file)),
  )
}

/** The files that differ from where the branch left `origin/master`: committed, edited and new. `null` where git fails. */
export function changedFiles(cwd: string): string[] | null {
  const git = (...args: string[]): string[] | null => {
    const run = Bun.spawnSync(['git', ...args], { cwd })
    return run.exitCode === 0 ? run.stdout.toString().split('\0').filter(Boolean) : null
  }
  const base = git('merge-base', 'origin/master', 'HEAD')?.[0]?.trim()
  if (base === undefined) return null
  // `--no-renames`: a file moved out of an input is a change of that input
  const tracked = git('diff', '--name-only', '--no-renames', '-z', base)
  const untracked = git('ls-files', '--others', '--exclude-standard', '-z')
  return tracked === null || untracked === null ? null : [...tracked, ...untracked]
}

if (import.meta.main && leaveOut(changedFiles(process.cwd()))) {
  console.error(
    'render tests left out: no change since origin/master reaches them (nightly.yml runs them)',
  )
  console.log(RENDER_TESTS.map((pattern) => `--path-ignore-patterns='${pattern}'`).join(' '))
}
