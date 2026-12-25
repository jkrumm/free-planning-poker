/**
 * Reads a tracker's CSV export into topics (docs/v9/UX.md, Decks and facilitation: Topics). Columns are found by their
 * header, case and order aside; the mapping per tracker:
 *
 * | Export | Told by | Title | Key | Stable id | Link |
 * |-|-|-|-|-|-|
 * | Jira ("Export CSV") | `Issue key` or `Issue id` | `Summary` | `Issue key` | `Issue id` | none |
 * | Linear ("Export issues as CSV") | `ID` and `Team` | `Title` | `ID` | none | none |
 * | GitHub Projects ("Export view data", tab-separated) | `URL` | `Title` | from the link | none | `URL` |
 * | Azure DevOps ("Export to CSV" of a query) | `ID` and `Work Item Type` | `Title`, or the deepest `Title n` | `ID` | `ID` | none |
 * | any other | | `Summary` or `Title` | `Key` | none | `URL`, `Issue URL` or `Link` |
 *
 * A link that names a tracker's issue (paste.ts, `refFromUrl`) gives the reference its site and fills what no column
 * holds. A row with neither title nor key is no topic. Pure: no file is opened and no request is made.
 */
import { clip, refFromUrl } from './paste.ts'
import { LIMITS } from './protocol/names.ts'
import type { TopicInput } from './protocol/types.ts'
import { parseTopicRef, type TrackerSource } from './values.ts'

const DELIMITERS = [',', '\t', ';'] as const

/** The delimiter the header line uses most, outside quotes; a comma where it uses none. */
function delimiterOf(text: string): string {
  const counts = new Map<string, number>(DELIMITERS.map((delimiter) => [delimiter, 0]))
  let quoted = false
  for (const char of text) {
    if (char === '"') quoted = !quoted
    else if (!quoted && (char === '\n' || char === '\r')) break
    else if (!quoted && counts.has(char)) counts.set(char, (counts.get(char) ?? 0) + 1)
  }
  let best: string = DELIMITERS[0]
  for (const delimiter of DELIMITERS)
    if ((counts.get(delimiter) ?? 0) > (counts.get(best) ?? 0)) best = delimiter
  return best
}

/**
 * The rows of a delimited file (RFC 4180): a quoted field may hold the delimiter, a line break and a doubled quote.
 * Lines end in CRLF, LF or CR; a byte order mark and empty lines are dropped.
 */
export function parseCsv(input: string): string[][] {
  const text = input.startsWith('\uFEFF') ? input.slice(1) : input
  const delimiter = delimiterOf(text)
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  const endRow = () => {
    row.push(field)
    if (row.length > 1 || row[0] !== '') rows.push(row)
    row = []
    field = ''
  }
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]!
    if (quoted) {
      if (char !== '"') field += char
      else if (text[index + 1] === '"') {
        field += '"'
        index += 1
      } else quoted = false
    } else if (char === '"' && field === '') quoted = true
    else if (char === delimiter) {
      row.push(field)
      field = ''
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[index + 1] === '\n') index += 1
      endRow()
    } else field += char
  }
  if (field !== '' || row.length > 0) endRow()
  return rows
}

type Columns = {
  readonly source: TrackerSource | null
  /** The title columns, the most specific first. */
  readonly titles: readonly number[]
  readonly key: number
  readonly id: number
  readonly url: number
}

function columnsOf(header: readonly string[]): Columns {
  const names = header.map((name) => name.trim().toLowerCase())
  const at = (...wanted: string[]) =>
    wanted.map((name) => names.indexOf(name)).find((index) => index !== -1) ?? -1
  /** Azure DevOps names a tree's levels "Title 1", "Title 2", ...; a row fills the one of its depth. */
  const levels = names
    .map((name, index) => ({ index, level: /^title (\d+)$/.exec(name)?.[1] }))
    .filter((column) => column.level !== undefined)
    .toSorted((a, b) => Number(b.level) - Number(a.level))
    .map((column) => column.index)
  const plain = at('summary', 'title')
  const titles = plain === -1 ? levels : [plain]
  const url = at('url', 'issue url', 'link')
  if (at('issue key') !== -1 || at('issue id') !== -1)
    return { source: 'jira', titles, key: at('issue key'), id: at('issue id'), url }
  const id = at('id')
  if (id !== -1 && at('work item type') !== -1)
    return { source: 'azure-devops', titles, key: id, id, url }
  if (id !== -1 && at('team') !== -1) return { source: 'linear', titles, key: id, id: -1, url }
  return { source: null, titles, key: at('key'), id: -1, url }
}

const cell = (row: readonly string[], index: number): string =>
  (row[index] ?? '').replace(/\s+/g, ' ').trim()

const linkOf = (text: string): string | null =>
  /^https?:\/\/[^\s<>"']+$/i.test(text) && text.length <= LIMITS.urlLength && URL.canParse(text)
    ? text
    : null

function topicOfRow(row: readonly string[], columns: Columns): TopicInput | undefined {
  const url = linkOf(cell(row, columns.url))
  const linked = url === null ? null : refFromUrl(url)
  const key = cell(row, columns.key) || (linked?.key ?? null)
  const id = cell(row, columns.id) || (linked?.id ?? null)
  const title = columns.titles.map((index) => cell(row, index)).find((text) => text !== '') ?? key
  if (title === null) return undefined
  return {
    title: clip(title, LIMITS.titleLength),
    url,
    ref:
      parseTopicRef({
        source: linked?.source ?? columns.source,
        id,
        key,
        site: linked?.site ?? null,
      }) ?? null,
  }
}

export type CsvTopics =
  | { readonly ok: true; readonly topics: readonly TopicInput[] }
  /** `no_title`: no title column; `no_topics`: nothing under the header. */
  | { readonly ok: false; readonly reason: 'no_title' | 'no_topics' }

/** Every row of an export as a topic, in the file's order. How many fit a queue is the caller's question. */
export function topicsFromCsv(text: string): CsvTopics {
  const [header, ...rows] = parseCsv(text)
  if (header === undefined) return { ok: false, reason: 'no_topics' }
  const columns = columnsOf(header)
  if (columns.titles.length === 0) return { ok: false, reason: 'no_title' }
  const topics = rows
    .map((row) => topicOfRow(row, columns))
    .filter((topic): topic is TopicInput => topic !== undefined)
  return topics.length === 0 ? { ok: false, reason: 'no_topics' } : { ok: true, topics }
}
