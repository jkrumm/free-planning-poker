import { afterEach, describe, expect, test } from 'bun:test'
import { execFileSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseChangelog } from '../apps/site/src/lib/changelog.ts'
import { prepare, preview, refusal, releaseName } from './release-notes.ts'

const root = new URL('..', import.meta.url).pathname
const changie = join(root, 'node_modules/.bin/changie')
const repos: string[] = []

/** A copy of this repository's changie setup, with its pending changes. */
function checkoutCopy(): string {
  const cwd = mkdtempSync(join(tmpdir(), 'fpp-release-'))
  repos.push(cwd)
  for (const path of ['.changie.yaml', '.changes', 'CHANGELOG.md']) {
    cpSync(join(root, path), join(cwd, path), { recursive: true })
  }
  return cwd
}

/** The copy released up to 8.5.0, with no pending change. */
function releaseRepo(): string {
  const cwd = checkoutCopy()
  const unreleased = join(cwd, '.changes/unreleased')
  for (const name of readdirSync(unreleased)) {
    if (name !== '.gitkeep') rmSync(join(unreleased, name))
  }
  execFileSync('git', ['init', '--quiet'], { cwd })
  return cwd
}

function fragment(cwd: string, kind: string, body: string): void {
  execFileSync(changie, ['new', '--kind', kind, '--body', body, '--interactive=false'], { cwd })
}

function lead(cwd: string, text: string): void {
  writeFileSync(join(cwd, '.changes/unreleased/lead.md'), `${text}\n`)
}

const pending = (cwd: string): string[] => readdirSync(join(cwd, '.changes/unreleased')).toSorted()

afterEach(() => {
  for (const cwd of repos.splice(0)) rmSync(cwd, { recursive: true, force: true })
})

describe('release notes', () => {
  test('CHANGELOG.md is what changie merge builds from .changes', () => {
    const merged = execFileSync(changie, ['merge', '--dry-run'], { cwd: root, encoding: 'utf8' })
    expect(merged.trim()).toBe(readFileSync(join(root, 'CHANGELOG.md'), 'utf8').trim())
  })

  test('the pending notes of this checkout are notes /roadmap can read', () => {
    // A lead or a fragment the page cannot parse fails here, not in the site build after the release commit.
    const releases = parseChangelog(preview(checkoutCopy(), '999.0.0'))
    expect(releases.map((release) => release.version)).toEqual(['999.0.0'])
  })

  test('a preview prints the lead and the fragments and consumes neither', () => {
    const cwd = releaseRepo()
    fragment(cwd, 'Fixed', 'The timer no longer jumps.')
    lead(cwd, 'Rooms keep time.')
    const before = pending(cwd)
    const [release] = parseChangelog(preview(cwd, '8.6.0'))
    expect(release?.compare).toEndWith('/compare/8.5.0...8.6.0')
    expect(release?.lead).toEqual(['Rooms keep time.'])
    expect(release?.sections).toEqual([
      { title: 'Fixed', items: [{ text: 'The timer no longer jumps.' }] },
    ])
    expect(pending(cwd)).toEqual(before)
    expect(existsSync(join(cwd, '.changes/8.6.0.md'))).toBe(false)
  })

  test('prepare consumes the pending files, rebuilds CHANGELOG.md and stages both', () => {
    const cwd = releaseRepo()
    fragment(cwd, 'Added', 'A room can be locked.')
    lead(cwd, 'Rooms can be locked.')
    prepare(cwd, '8.6.0')
    expect(pending(cwd)).toEqual(['.gitkeep'])
    const releases = parseChangelog(readFileSync(join(cwd, 'CHANGELOG.md'), 'utf8'))
    expect(releases.slice(0, 2).map((release) => release.version)).toEqual(['8.6.0', '8.5.0'])
    expect(preview(cwd, '8.6.0')).toBe(readFileSync(join(cwd, '.changes/8.6.0.md'), 'utf8').trim())
    const staged = execFileSync('git', ['diff', '--cached', '--name-only'], {
      cwd,
      encoding: 'utf8',
    })
    expect(staged).toContain('.changes/8.6.0.md')
    expect(staged).toContain('CHANGELOG.md')
  })

  test('a lead that opens with a title names the heading and the release, and keeps the line out of the text', () => {
    const cwd = releaseRepo()
    fragment(cwd, 'Added', 'A room can be locked.')
    lead(cwd, '# Rooms can be locked.\n\nThree rooms at once, without an account.')
    expect(releaseName(cwd, '8.6.0')).toBe('v8.6.0 — Rooms can be locked.')
    const [release] = parseChangelog(preview(cwd, '8.6.0'))
    expect(release).toMatchObject({
      version: '8.6.0',
      title: 'Rooms can be locked.',
      lead: ['Three rooms at once, without an account.'],
    })
    prepare(cwd, '8.6.0')
    const notes = readFileSync(join(cwd, '.changes/8.6.0.md'), 'utf8')
    expect(notes.split('\n')[0]).toMatch(
      /^## \[8\.6\.0\]\(https?:\/\/\S+\) \(\d{4}-\d{2}-\d{2}\) — Rooms can be locked\.$/,
    )
    expect(notes).not.toContain('# Rooms can be locked.')
    // CHANGELOG.md is merged from the batched file, so the title rides along
    const [merged] = parseChangelog(readFileSync(join(cwd, 'CHANGELOG.md'), 'utf8'))
    expect(merged).toMatchObject({ version: '8.6.0', title: 'Rooms can be locked.' })
    expect(merged?.lead).toEqual(['Three rooms at once, without an account.'])
  })

  test('an untitled lead and a release without a lead keep the bare heading and name', () => {
    const cwd = releaseRepo()
    expect(releaseName(cwd, '8.5.1')).toBe('v8.5.1')
    fragment(cwd, 'Fixed', 'The timer no longer jumps.')
    lead(cwd, 'Rooms keep time.')
    expect(releaseName(cwd, '8.6.0')).toBe('v8.6.0')
    const [release] = parseChangelog(preview(cwd, '8.6.0'))
    expect(release?.title).toBeUndefined()
    expect(release?.lead).toEqual(['Rooms keep time.'])
    prepare(cwd, '8.6.0')
    expect(readFileSync(join(cwd, '.changes/8.6.0.md'), 'utf8').split('\n')[0]).toMatch(
      /\(\d{4}-\d{2}-\d{2}\)$/,
    )
    expect(releaseName(cwd, '8.6.0')).toBe('v8.6.0')
  })

  test('a patch with a pending lead is refused, so the lead is not spent on it', () => {
    const cwd = releaseRepo()
    fragment(cwd, 'Fixed', 'The timer no longer jumps.')
    lead(cwd, 'Free Planning Poker is rebuilt.')
    expect(() => prepare(cwd, '8.5.1')).toThrow('a patch, which has no lead')
    expect(pending(cwd)).toContain('lead.md')
    expect(refusal(cwd, '8.6.0')).toBeUndefined()
  })

  test('a release with no fragment is refused and writes nothing; a major may stand on its lead', () => {
    const cwd = releaseRepo()
    expect(refusal(cwd, '8.5.1')).toContain('bunx changie new')
    lead(cwd, 'Free Planning Poker is rebuilt.')
    expect(() => prepare(cwd, '8.6.0')).toThrow('no fragment')
    expect(existsSync(join(cwd, '.changes/8.6.0.md'))).toBe(false)
    expect(refusal(cwd, '9.0.0')).toBeUndefined()
    prepare(cwd, '9.0.0')
    const [release] = parseChangelog(readFileSync(join(cwd, 'CHANGELOG.md'), 'utf8'))
    expect(release).toMatchObject({
      version: '9.0.0',
      lead: ['Free Planning Poker is rebuilt.'],
      sections: [],
    })
  })
})
