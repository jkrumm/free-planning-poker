/**
 * The cap on the journeys of the end-to-end suite: `make check-fast` fails when `*.e2e.ts` of this folder open more tests
 * than `JOURNEY_CAP`. The cap only goes down: a new journey removes or merges one (.claude/rules/tests.md).
 *
 * Counted from the sources, not by Playwright: every line that opens a test (`test(`, `test.fail` or `test.only` with a
 * title). A title that is not a plain string (a template, a variable) fails: a loop makes such tests, and one line of
 * a loop is more than one journey.
 */
export const JOURNEY_CAP = 12

// `test.fail()` without an argument annotates a running test and opens none.
const OPENS_A_TEST = /^[ \t]*test(?:\.(?:fail|only))?\(\s*(?<title>[^\s)])/gm

export const checkCap = (sources: Readonly<Record<string, string>>, cap: number) => {
  const counted = Object.entries(sources)
    .toSorted(([a], [b]) => a.localeCompare(b))
    .flatMap(([file, source]) =>
      [...source.matchAll(OPENS_A_TEST)].map((match) => {
        const quote = match.groups?.['title']
        return {
          at: `${file}:${source.slice(0, match.index).split('\n').length}`,
          plain: quote === "'" || quote === '"',
        }
      }),
    )
  const summary = `${counted.length} journeys, cap ${cap}`
  const looped = counted
    .filter(({ plain }) => !plain)
    .map(({ at }) => `${at}: a title is a plain string, so no loop makes journeys`)
  const over = counted.length > cap ? counted.map(({ at }) => at) : []
  const found = [...over, ...looped]
  return { exitCode: found.length === 0 ? 0 : 1, lines: [...found, summary] }
}

/** The suite's own files, by name. */
export const suiteSources = async (): Promise<Record<string, string>> => {
  const names = await Array.fromAsync(new Bun.Glob('*.e2e.ts').scan(import.meta.dirname))
  return Object.fromEntries(
    await Promise.all(
      names.map(async (name) => [name, await Bun.file(`${import.meta.dirname}/${name}`).text()]),
    ),
  )
}

if (import.meta.main) {
  const { exitCode, lines } = checkCap(await suiteSources(), JOURNEY_CAP)
  console.log(lines.join('\n'))
  process.exit(exitCode)
}
