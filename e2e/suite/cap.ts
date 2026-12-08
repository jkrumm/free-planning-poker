/**
 * The cap on the journeys of the end-to-end suite: `make check-fast` fails when `*.e2e.ts` of this folder open more tests
 * than `JOURNEY_CAP`. The cap only goes down: a new journey removes or merges one (.claude/rules/tests.md).
 *
 * Counted from the sources, not by Playwright: every line that opens a test (`test(`, `test.fail` or `test.only` with a
 * title). A title that is not a plain string (a template, a variable) counts as two, because a loop makes at least two.
 */
export const JOURNEY_CAP = 39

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
          journeys: quote === "'" || quote === '"' ? 1 : 2,
        }
      }),
    )
  const total = counted.reduce((sum, { journeys }) => sum + journeys, 0)
  const summary = `${total} journeys, cap ${cap}`
  if (total <= cap) return { exitCode: 0, lines: [summary] }
  const files = counted.map(({ at, journeys }) =>
    journeys === 1 ? at : `${at} (counts as ${journeys})`,
  )
  return { exitCode: 1, lines: [...files, summary] }
}

if (import.meta.main) {
  const names = await Array.fromAsync(new Bun.Glob('*.e2e.ts').scan(import.meta.dirname))
  const sources = Object.fromEntries(
    await Promise.all(
      names.map(async (name) => [name, await Bun.file(`${import.meta.dirname}/${name}`).text()]),
    ),
  )
  const { exitCode, lines } = checkCap(sources, JOURNEY_CAP)
  console.log(lines.join('\n'))
  process.exit(exitCode)
}
