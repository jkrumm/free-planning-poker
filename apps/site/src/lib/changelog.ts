export interface ChangelogItem {
  text: string
}

export interface ChangelogSection {
  title: string
  items: ChangelogItem[]
}

export interface Release {
  version: string
  date: string
  compare?: string
  /** The title the release lead carried, `# <title>`, after the day on the heading. A release without one has none. */
  title?: string
  /** The paragraphs a release opens with, before its first section. A patch has none. */
  lead: string[]
  sections: ChangelogSection[]
}

class ChangelogError extends Error {
  line: number

  constructor(line: number, reason: string, text: string) {
    super(`CHANGELOG.md line ${line}: ${reason}: ${text}`)
    this.name = 'ChangelogError'
    this.line = line
  }
}

const linkedHeading = /^## \[([^\]]+)\]\((https?:\/\/[^)]+)\) \((\d{4}-\d{2}-\d{2})\)(?: — (.+))?$/
const plainHeading = /^## (\d+\.\d+\.\d+) \((\d{4}-\d{2}-\d{2})\)(?: — (.+))?$/
const sectionHeading = /^### (.+)$/
const bullet = /^\* (.+)$/
const commitLink = /\s?\(\[[0-9a-f]{7,40}\]\(https?:\/\/[^)]+\)\)/
const otherLink = /\[([^\]]+)\]\([^)]+\)/g

function parseHeading(line: string, lineNo: number): Release {
  const linked = linkedHeading.exec(line)
  if (linked) {
    const [, version = '', compare = '', date = '', title] = linked
    return { version, date, compare, ...(title ? { title } : {}), lead: [], sections: [] }
  }
  const plain = plainHeading.exec(line)
  if (plain) {
    const [, version = '', date = '', title] = plain
    return { version, date, ...(title ? { title } : {}), lead: [], sections: [] }
  }
  throw new ChangelogError(lineNo, 'unrecognised release heading', line)
}

/** The page prints text, so a link keeps its words and bold and code marks go. */
function plainText(markdown: string): string {
  return markdown
    .replace(otherLink, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim()
}

/** release-it ended each bullet with a link to its commit; the page prints the words only. */
function parseItem(body: string): ChangelogItem {
  return { text: plainText(body.replace(commitLink, '')) }
}

/**
 * Releases in file order, which is newest first. `changie merge` builds the changelog from .changes. Lines before the
 * first release are prose, and a level-one line is a document title (CHANGELOG.md holds an older one mid-file): both
 * are skipped. A bullet with no section heading, as the releases before 8.3.0 have, goes into an untitled section.
 * Prose before a release's first section or bullet is its lead, one paragraph per block of lines. A level-two line
 * that is not a release heading, and any other unknown line, fails the parse with its line number.
 */
export function parseChangelog(text: string): Release[] {
  const releases: Release[] = []
  let section: ChangelogSection | undefined
  let openParagraph = false
  for (const [index, raw] of text.split('\n').entries()) {
    const lineNo = index + 1
    const line = raw.trimEnd()
    if (line.startsWith('# ')) continue
    if (line.startsWith('## ')) {
      releases.push(parseHeading(line, lineNo))
      section = undefined
      openParagraph = false
      continue
    }
    const current = releases.at(-1)
    if (current === undefined) continue
    if (line === '') {
      openParagraph = false
      continue
    }
    const heading = sectionHeading.exec(line)
    if (heading) {
      section = { title: heading[1] ?? '', items: [] }
      current.sections.push(section)
      continue
    }
    const entry = bullet.exec(line)
    if (entry) {
      if (section === undefined) {
        section = { title: '', items: [] }
        current.sections.push(section)
      }
      // Two commits with the same subject would print as a doubled line, their links being gone.
      const item = parseItem(entry[1] ?? '')
      if (!section.items.some(({ text }) => text === item.text)) section.items.push(item)
      continue
    }
    if (section === undefined && !line.startsWith('#')) {
      if (openParagraph) current.lead.push(`${current.lead.pop()} ${plainText(line)}`)
      else current.lead.push(plainText(line))
      openParagraph = true
      continue
    }
    throw new ChangelogError(lineNo, 'unrecognised line in a release', line)
  }
  return releases
}

/** The changie kinds a fragment may carry, in the order the page prints them, with the words it prints. */
const fragmentKinds = [
  ['Added', 'New'],
  ['Changed', 'Improved'],
  ['Fixed', 'Fixed'],
  ['Removed', 'Removed'],
  ['Security', 'Security'],
] as const

export interface PendingNotes {
  lead: string[]
  sections: ChangelogSection[]
}

function parseFragment(name: string, raw: string): { kind: string; text: string; time: number } {
  const data = Bun.YAML.parse(raw) as { kind?: unknown; body?: unknown; time?: unknown } | null
  const kind = String(data?.kind)
  if (!fragmentKinds.some(([known]) => known === kind)) {
    throw new Error(`${name}: unknown kind "${kind}"`)
  }
  const text = typeof data?.body === 'string' ? plainText(data.body.replace(/\s+/g, ' ')) : ''
  if (text === '') throw new Error(`${name}: no body`)
  return { kind, text, time: Date.parse(String(data?.time)) || 0 }
}

/** The lead's paragraphs. Its `# <title>` first line names the release (scripts/release-notes.ts) and is not prose. */
function leadParagraphs(raw: string): string[] {
  return raw
    .trim()
    .replace(/^# .+/, '')
    .split(/\n\s*\n/)
    .map((paragraph) => plainText(paragraph.replace(/\s+/g, ' ')))
    .filter(Boolean)
}

/**
 * What the next release will say, from the text of each pending file in .changes/unreleased, keyed by path: the changie
 * fragments grouped by kind, newest first, and the lead if one is pending. A fragment that cannot be read fails with
 * its file name.
 */
export function parseFragments(files: Record<string, string>): PendingNotes {
  let lead: string[] = []
  const fragments: ReturnType<typeof parseFragment>[] = []
  for (const [path, raw] of Object.entries(files)) {
    const name = path.slice(path.lastIndexOf('/') + 1)
    if (name === 'lead.md') lead = leadParagraphs(raw)
    else fragments.push(parseFragment(name, raw))
  }
  fragments.sort((a, b) => b.time - a.time)
  const sections = fragmentKinds.flatMap(([kind, title]) => {
    const items = fragments.filter((entry) => entry.kind === kind).map(({ text }) => ({ text }))
    return items.length > 0 ? [{ title, items }] : []
  })
  return { lead, sections }
}
