/**
 * The release notes come from changie fragments, never from commit subjects. release-it computes the version
 * (.release-it.json) and calls this from its hooks; release.yml calls `preview`.
 *
 *   preview <version>  prints the notes of the coming release and deletes nothing
 *   check <version>    exits 1 when a real release of this version is refused
 *   prepare <version>  check, then writes .changes/<version>.md (consuming the fragments and the lead), rebuilds
 *                      CHANGELOG.md and stages both, because release-it's own commit stages tracked files only
 *
 * A release needs a fragment. A major may instead stand on its lead (.changes/unreleased/lead.md). A patch has no
 * lead, so a pending one refuses it: the batch would spend the lead on the wrong release.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const UNRELEASED = join('.changes', 'unreleased')
/** changie resolves --header-path inside the unreleased directory. */
const LEAD = 'lead.md'
/** The changie that bun installed at the version package.json pins. */
const CHANGIE = fileURLToPath(new URL('../node_modules/.bin/changie', import.meta.url))

function changie(cwd: string, args: string[]): string {
  return execFileSync(CHANGIE, args, { cwd, encoding: 'utf8' })
}

function hasLead(cwd: string): boolean {
  return existsSync(join(cwd, UNRELEASED, LEAD))
}

function batchArgs(cwd: string, version: string): string[] {
  return ['batch', version, ...(hasLead(cwd) ? ['--header-path', LEAD] : [])]
}

/** Why a real release of this version is refused, or undefined when it can be cut. */
export function refusal(cwd: string, version: string): string | undefined {
  if (!version.endsWith('.0') && hasLead(cwd)) {
    return `${LEAD} is pending and ${version} is a patch, which has no lead: remove it, or cut the minor or major it was written for`
  }
  const dir = join(cwd, UNRELEASED)
  if (existsSync(dir) && readdirSync(dir).some((name) => name.endsWith('.yaml'))) return undefined
  const major = /^\d+\.0\.0$/.test(version)
  if (major && hasLead(cwd)) return undefined
  return `no fragment in ${UNRELEASED}: a release needs one (bunx changie new)${major ? `, or for a major its lead (${LEAD})` : ''}`
}

/** The notes as the release will print them: the batched file once it exists, else a batch that writes nothing. */
export function preview(cwd: string, version: string): string {
  const batched = join(cwd, '.changes', `${version}.md`)
  if (existsSync(batched)) return readFileSync(batched, 'utf8').trim()
  return changie(cwd, [...batchArgs(cwd, version), '--dry-run']).trim()
}

function assertReleasable(cwd: string, version: string): void {
  const reason = refusal(cwd, version)
  if (reason !== undefined) throw new Error(reason)
}

export function prepare(cwd: string, version: string): void {
  assertReleasable(cwd, version)
  changie(cwd, batchArgs(cwd, version))
  changie(cwd, ['merge'])
  execFileSync('git', ['add', '--', '.changes', 'CHANGELOG.md'], { cwd })
}

if (import.meta.main) {
  const [command, version = ''] = process.argv.slice(2)
  const cwd = process.cwd()
  try {
    if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`not a version: "${version}"`)
    if (command === 'preview') {
      console.log(preview(cwd, version))
      const reason = refusal(cwd, version)
      if (reason !== undefined) console.error(`a real release would be refused: ${reason}`)
    } else if (command === 'check') assertReleasable(cwd, version)
    else if (command === 'prepare') prepare(cwd, version)
    else throw new Error('usage: bun scripts/release-notes.ts preview|check|prepare <version>')
  } catch (error) {
    console.error(`release-notes: ${error instanceof Error ? error.message : String(error)}`)
    process.exit(1)
  }
}
