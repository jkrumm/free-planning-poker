/**
 * The release notes come from changie fragments, never from commit subjects. release-it computes the version
 * (.release-it.json) and calls this from its hooks; release.yml calls `preview` and `name`.
 *
 *   preview <version>  prints the notes of the coming release and deletes nothing
 *   name <version>     prints the GitHub release's name for that release
 *   check <version>    exits 1 when a real release of this version is refused
 *   prepare <version>  check, then writes .changes/<version>.md (consuming the fragments and the lead), rebuilds
 *                      CHANGELOG.md and stages both, because release-it's own commit stages tracked files only
 *
 * A release needs a fragment. A major may instead stand on its lead (.changes/unreleased/lead.md). A patch has no
 * lead, so a pending one refuses it: the batch would spend the lead on the wrong release.
 *
 * A lead may open with `# <title>`, which names the release: the title moves onto the version heading
 * (`## [8.6.0](...) (2026-12-02) — Rooms can be locked.`) and so into CHANGELOG.md, out of the lead's text, and
 * the GitHub release is named `v8.6.0 — Rooms can be locked.` (release.yml passes it; the repo-standards skill,
 * release.md). Without a title the heading and the name stay bare.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const UNRELEASED = join('.changes', 'unreleased')
/** changie resolves --header-path inside the unreleased directory. */
const LEAD = 'lead.md'
/** The lead without its title line: the header changie batches and consumes. */
const LEAD_TEXT = '.lead-text.md'
/** The changie that bun installed at the version package.json pins. */
const CHANGIE = fileURLToPath(new URL('../node_modules/.bin/changie', import.meta.url))

function changie(cwd: string, args: string[]): string {
  return execFileSync(CHANGIE, args, { cwd, encoding: 'utf8' })
}

function hasLead(cwd: string): boolean {
  return existsSync(join(cwd, UNRELEASED, LEAD))
}

type Lead = { title?: string | undefined; text: string }

/** The lead's `# <title>` first line and the text under it; either may be missing, and so may the lead. */
function readLead(cwd: string): Lead {
  const path = join(cwd, UNRELEASED, LEAD)
  const lead = existsSync(path) ? readFileSync(path, 'utf8').trim() : ''
  const titled = /^# (.+)\n?/.exec(lead)
  return {
    title: titled?.[1]?.trim() || undefined,
    text: (titled ? lead.slice(titled[0].length) : lead).trim(),
  }
}

/** `changie batch <version>` with the lead's text as the header, and the title it carries for the heading. */
function batch(
  cwd: string,
  version: string,
  extraArgs: string[],
): { notes: string; title: string | undefined } {
  const { title, text } = readLead(cwd)
  const header = join(cwd, UNRELEASED, LEAD_TEXT)
  if (text) writeFileSync(header, `${text}\n`)
  try {
    const notes = changie(cwd, [
      'batch',
      version,
      ...extraArgs,
      ...(text ? ['--header-path', LEAD_TEXT] : []),
    ])
    return { notes, title }
  } finally {
    rmSync(header, { force: true })
  }
}

/** The title after the day on the first line, the version heading. */
function withTitle(notes: string, title: string | undefined): string {
  if (!title) return notes
  const [heading = '', ...rest] = notes.split('\n')
  return [`${heading.trimEnd()} — ${title}`, ...rest].join('\n')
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
  const { notes, title } = batch(cwd, version, ['--dry-run'])
  return withTitle(notes.trim(), title)
}

/** The GitHub release's name: the title the lead carries, and the bare version when it carries none. */
export function releaseName(cwd: string, version: string): string {
  const { title } = readLead(cwd)
  return title ? `v${version} — ${title}` : `v${version}`
}

function assertReleasable(cwd: string, version: string): void {
  const reason = refusal(cwd, version)
  if (reason !== undefined) throw new Error(reason)
}

export function prepare(cwd: string, version: string): void {
  assertReleasable(cwd, version)
  const { title } = batch(cwd, version, [])
  // the versioned file is what CHANGELOG.md is merged from and what a later preview reads
  const batched = join(cwd, '.changes', `${version}.md`)
  writeFileSync(batched, withTitle(readFileSync(batched, 'utf8'), title))
  // changie consumed the lead text; the lead file itself, title line included, goes with it
  rmSync(join(cwd, UNRELEASED, LEAD), { force: true })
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
    } else if (command === 'name') console.log(releaseName(cwd, version))
    else if (command === 'check') assertReleasable(cwd, version)
    else if (command === 'prepare') prepare(cwd, version)
    else throw new Error('usage: bun scripts/release-notes.ts preview|name|check|prepare <version>')
  } catch (error) {
    console.error(`release-notes: ${error instanceof Error ? error.message : String(error)}`)
    process.exit(1)
  }
}
