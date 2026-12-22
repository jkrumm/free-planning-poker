// Managed by basalt-ui: `basalt-ui sync` rewrites this file. A harness hook calls it as `node hook.mjs <event>`.
// The protocol is frozen: the event JSON on stdin, exit 0 allows, 2 blocks with stderr to the model, anything else allows.
// The skill hint goes out once per session. On the first UI pre-edit it refuses that edit (exit 2), so it is read
// before the edit; a later one rides on post-edit: appended to stderr on exit 2, else as
// `hookSpecificOutput.additionalContext` JSON on stdout. It needs no install.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, realpathSync, writeFileSync, writeSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const event = process.argv[2] ?? ''
// The install is the directory above this file's .basalt/, whichever harness ran it from wherever.
const project = dirname(dirname(fileURLToPath(import.meta.url)))
let roots = []
let profiles = []
let agents = true // Pi reads no subagent file, so its install names no reviewer
let marketing = [] // paths inside a site root whose pages sell
let design = 'DESIGN.md'
let input = {}
const notes = []

/** The file that says `key` was said in this session (a subagent is its own), or null with no session. */
function marker(key) {
  const session = input?.session_id
  if (typeof session !== 'string' || session === '') return null
  const id = createHash('sha1').update([project, session, input.agent_id ?? '', key].join('\0')).digest('hex')
  return join(tmpdir(), `basalt-note-${id}`)
}

/** Queues a note the first time its key is seen in this session. */
function tell(key, note) {
  const path = marker(key)
  if (path === null || (event !== 'post-edit' && event !== 'pre-edit')) return
  try {
    writeFileSync(path, '', { flag: 'wx' })
  } catch (error) {
    // Unmarked, a pre-edit note would refuse every retry, so it waits for post-edit.
    if (error.code === 'EEXIST' || event === 'pre-edit') return
  }
  notes.push(note)
}

function end(code, stderr = '') {
  let status = code
  // Only the route notes reach here on pre-edit, and a session has one edit refused for them.
  if (event === 'pre-edit' && notes.length > 0) {
    status = 2
    writeFileSync(marker('refused'), '')
    notes.unshift('basalt hook: this edit is refused once so the skill is read first. Load it, then make the same edit again.')
  }
  const said = notes.join('\n')
  if (said && status !== 2) {
    writeSync(1, JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: said } }))
  }
  process.stderr.write(said && status === 2 ? `${[stderr.trimEnd(), said].filter(Boolean).join('\n')}\n` : stderr)
  process.exit(status)
}

/** A guard that cannot run allows the edit and says so: a broken release never stops every edit. */
function allow(why) {
  const line = `basalt hook: ${why}, so the edit is allowed and the basalt guard is off. Install the dependencies, then run basalt-ui doctor.`
  if (event === 'post-edit') {
    hint()
    tell('off', line)
  }
  end(0, `${line}\n`)
}

/** The path with symlinks resolved, through its nearest existing directory. */
function real(path) {
  try {
    return realpathSync(path)
  } catch {
    return dirname(path) === path ? path : join(real(dirname(path)), basename(path))
  }
}

/** The files the event edits: `file_path`, or the headers of an apply_patch body. */
function editedFiles() {
  const { file_path: path, command } = input?.tool_input ?? {}
  const patched = [...String(command ?? '').matchAll(/^\*\*\* (?:Add File|Update File|Move to): (.+)$/gm)]
  const files = typeof path === 'string' ? [path] : patched.map((m) => m[1].trim())
  return files.map((file) => resolve(typeof input.cwd === 'string' ? input.cwd : process.cwd(), file))
}

const CHART = /basalt-ui\/(?:charts|astro\/mdx\/Chart)|<(?:CartesianChart|Lines|Bars|Sparkline|MiniBars|Heatmap|BandStrip|IntervalTrack|Treemap|Sankey|Waffle|Gauge|Waterfall|RangeNavigator)\b/

/** What the event writes: whole content, replacement text or a patch body. A new file has nothing else to read. */
function written() {
  const { content, new_string: next, edits, command } = input?.tool_input ?? {}
  return [content, next, command, ...(Array.isArray(edits) ? edits.map((e) => e?.new_string) : [])].join('\n')
}

/** Names the skills to load, on the first edit of a UI file under a declared root. */
function route() {
  const refused = event === 'pre-edit' ? marker('refused') : null
  if (refused !== null && existsSync(refused)) return
  const ui = editedFiles().flatMap((abs) => {
    if (!/\.(?:tsx|jsx|astro|css)$/.test(abs)) return []
    const rel = relative(real(project), real(abs)).split(sep).join('/')
    if (rel.startsWith('..') || rel.includes('node_modules/')) return []
    const owner = roots
      .map((root, i) => [root, profiles[i]])
      .filter(([root]) => root === '.' || rel.startsWith(`${root}/`))
      .toSorted((a, b) => b[0].length - a[0].length)[0]
    if (owner === undefined || owner[1] === 'tokens') return []
    const sells = owner[1] === 'site' && marketing.some((path) => rel === path || rel.startsWith(`${path}/`))
    return [{ abs, profile: owner[1], sells }]
  })
  if (ui.length === 0) return
  // Its own key: the note a content page got must not swallow it.
  if (ui.some((f) => f.sells)) {
    tell('landing', `basalt hook: this path sells (\`marketing\` in .basalt/manifest.json). Load the basalt-landing skill before writing it. Where sources disagree the order is ${design}, then the owner's verdicts and the reference pages the brief names, then the basalt rules. The owner's verdict passes the page.`)
  }
  // A site-only install places the site skill and reviewer alone, so it names no other.
  if (profiles.every((p) => p === 'site' || p === 'tokens')) {
    return tell('route', `basalt hook: this is a basalt-ui site. Load the basalt-site skill before writing UI. The page is done when its Verify list passes${agents ? ' and basalt-site-reviewer has scored the shot frames' : ''}.`)
  }
  const draws = ({ abs }) => !abs.endsWith('.css') && (CHART.test(written()) || (existsSync(abs) && CHART.test(readFileSync(abs, 'utf8'))))
  const more = [
    ...(ui.some(draws) ? ['This file draws a chart: load basalt-charts too.'] : []),
    ...(ui.some((f) => f.profile === 'site' && f.abs.endsWith('.astro')) ? ['This is a site page: load basalt-site too.'] : []),
  ]
  tell('route', ['basalt hook: this is a basalt-ui app. Load the basalt-design skill before writing UI.', ...more, `The page is done when basalt-design's Done list passes (gates, shot frames${agents ? ', basalt-design-reviewer' : ''}).`].join(' '))
}

/** A note that cannot be built never costs the lint run. */
function hint() {
  try {
    route()
  } catch {}
}

/** The local bin: beside each declared root's package (the isolated linker), then at the root. */
function findBin() {
  for (const root of [...roots, '.']) {
    for (let at = join(project, root); ; at = dirname(at)) {
      if (existsSync(join(at, 'node_modules/.bin/basalt-ui'))) return join(at, 'node_modules/.bin/basalt-ui')
      if (at === project || dirname(at) === at) break
    }
  }
  return null
}

let raw = ''
try {
  raw = readFileSync(0, 'utf8')
  // The bin answers an event that is not JSON.
  try { input = JSON.parse(raw) } catch {}
  const manifest = JSON.parse(readFileSync(join(project, '.basalt/manifest.json'), 'utf8'))
  const listed = Object.entries(manifest.roots ?? {})
  const declared = listed.length > 0 ? listed : [['src', manifest.profile]]
  roots = declared.map(([r]) => r.replace(/^(?:\.\/)+|\/+$/g, '') || '.')
  profiles = declared.map(([, profile]) => profile)
  agents = (manifest.harnesses ?? ['claude-code']).some((h) => h !== 'pi')
  marketing = (manifest.marketing ?? []).map((path) => path.replace(/^(?:\.\/)+|\/+$/g, ''))
  if (typeof manifest.design === 'string') design = manifest.design
} catch (error) {
  allow(`the manifest could not be read (${error instanceof Error ? error.message : String(error)})`)
}
const bin = findBin()
if (bin === null) allow('basalt-ui is not installed')
const run = spawnSync(bin, ['lint', '--hook', event], { input: raw, cwd: project, encoding: 'utf8' })
if (run.error || ![0, 2].includes(run.status)) {
  allow(`basalt-ui lint did not run (${run.error?.code ?? `exit ${run.status}`})`)
}
hint()
end(run.status, run.stderr)
