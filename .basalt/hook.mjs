// Managed by basalt-ui: `basalt-ui sync` rewrites this file. A harness hook calls it as `node hook.mjs <event>`.
// The protocol is frozen: the event JSON on stdin, exit 0 allows, 2 blocks with stderr to the model, anything else allows.
// The install that answers is the one that owns the edited file (a git worktree has its own), so its manifest, bin and
// working directory are used; a stop asks every install this session edited.
// The skill hint goes out once per session and install. On the first UI pre-edit it refuses that edit (exit 2), so it is read
// before the edit; a later one rides on post-edit: appended to stderr on exit 2, else as
// `hookSpecificOutput.additionalContext` JSON on stdout. It needs no install.
// An edit no file of which can hold a finding, and a stop with no changed lintable file, are answered here without the bin.
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync, writeSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const event = process.argv[2] ?? ''
// This shim's install is the directory above its .basalt/, whichever harness ran it from wherever.
const project = dirname(dirname(fileURLToPath(import.meta.url)))
let input = {}
const notes = []
const noted = new Set() // installs whose skill hint is in `notes`
// One directory per user in TMPDIR holds every marker, and a marker expires after a week.
const markers = join(tmpdir(), `basalt-notes-${process.getuid?.() ?? 0}`)
const WEEK = 7 * 24 * 60 * 60 * 1000

/** A marker file for these parts of this session, or null with no session. */
function sessionFile(...parts) {
  const session = input?.session_id
  if (typeof session !== 'string' || session === '') return null
  return join(markers, createHash('sha1').update([session, ...parts].join('\0')).digest('hex'))
}

/** The file that says `key` was said for this install in this session (a subagent is its own). */
const marker = (install, key) => sessionFile(install, input?.agent_id ?? '', key)

/** Removes expired markers; only names marker() writes, and never at the cost of the hook. */
function prune() {
  try {
    for (const name of readdirSync(markers)) {
      if (!/^[0-9a-f]{40}$/.test(name)) continue
      const file = join(markers, name)
      try {
        if (Date.now() - statSync(file).mtimeMs > WEEK) rmSync(file, { force: true })
      } catch {}
    }
  } catch {}
}

/** Queues a note the first time its key is seen for this install in this session. */
function tell(install, key, note) {
  const path = marker(install, key)
  if (path === null || (event !== 'post-edit' && event !== 'pre-edit')) return
  try {
    mkdirSync(markers, { recursive: true })
  } catch {} // the write below fails and says why
  try {
    writeFileSync(path, '', { flag: 'wx' })
    prune()
  } catch (error) {
    // Unmarked, a pre-edit note would refuse every retry, so it waits for post-edit.
    if (error.code === 'EEXIST' || event === 'pre-edit') return
  }
  notes.push(note)
  noted.add(install)
}

function end(code, stderr = '') {
  let status = code
  // Only the route notes reach here on pre-edit, and a session has one edit per install refused for them.
  if (event === 'pre-edit' && notes.length > 0) {
    status = 2
    for (const install of noted) writeFileSync(marker(install, 'refused'), '')
    notes.unshift('basalt hook: this edit is refused once so the skill is read first. Load it, then make the same edit again.')
  }
  const said = notes.join('\n')
  if (said && status !== 2) {
    writeSync(1, JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: said } }))
  }
  process.stderr.write(said && status === 2 ? `${[stderr.trimEnd(), said].filter(Boolean).join('\n')}\n` : stderr)
  process.exit(status)
}

const inProject = (path) => relative(real(project), path).split(sep).join('/')

/** A guard that cannot run allows the edit and says so: a broken release never stops every edit. */
function allow(at, why) {
  const where = at.install === project ? '' : ` in ${inProject(at.install)}`
  const line = `basalt hook: ${why}${where}, so the edit is allowed and the basalt guard is off. Install the dependencies, then run basalt-ui doctor.`
  if (event === 'post-edit') {
    hint(at)
    tell(at.install, 'off', line)
  }
  return { status: 0, stderr: `${line}\n` }
}

/** The path with symlinks resolved, through its nearest existing directory. */
function real(path) {
  try {
    return realpathSync(path)
  } catch {
    return dirname(path) === path ? path : join(real(dirname(path)), basename(path))
  }
}

/** The nearest directory above `file`, inside this shim's install, with a manifest of its own; else that install. */
function owner(file) {
  const top = real(project)
  const path = real(file)
  if (!path.startsWith(`${top}${sep}`) || path.split(sep).includes('node_modules')) return project
  for (let at = dirname(path); at !== top; at = dirname(at)) {
    if (existsSync(join(at, '.basalt/manifest.json'))) return at
  }
  return project
}

/** The files the event edits: `file_path`, or the headers of an apply_patch body. */
function editedFiles() {
  const { file_path: path, command } = input?.tool_input ?? {}
  const patched = [...String(command ?? '').matchAll(/^\*\*\* (?:Add File|Update File|Move to): (.+)$/gm)]
  const files = typeof path === 'string' && path !== '' ? [path] : patched.map((m) => m[1].trim())
  // As the bin reads them: it runs in the install, so that is the base of an event with no cwd.
  return files.map((file) => resolve(typeof input?.cwd === 'string' && input.cwd !== '' ? input.cwd : project, file))
}

// The bin's own two tests (LINTABLE and inRoots), copied since the shim imports no package; hook.test.ts pins them equal.
const LINTABLE = /\.(?:[cm]?[jt]sx?|css|astro|mdx|html)$/
const inRoots = (roots, rel) => roots.some((r) => r === '.' || rel === r || rel.startsWith(`${r}/`))

/** Whether the bin could refuse or report an edit of `file`: a lintable file under a root, or before the edit a guarded path. */
function matters({ install, roots, managed }, file) {
  const rel = relative(real(install), real(file)).split(sep).join('/')
  if (rel === '' || rel.startsWith('..') || isAbsolute(rel)) return false
  if (LINTABLE.test(rel) && inRoots(roots, rel)) return true
  return event === 'pre-edit' && (rel.split('/').some((part) => part.startsWith('.')) || Object.hasOwn(managed, rel))
}

/** True when git ran and lists no changed lintable file under the roots; a git that fails or warns never reads as clean. */
function clean({ install, roots }) {
  const args = ['--no-optional-locks', 'status', '--porcelain', '-z', '--untracked-files=all', '--', ...roots]
  const run = spawnSync('git', args, { cwd: install, encoding: 'utf8' })
  // An entry ends in its path, and a rename adds the old one as its own; only the extension is read.
  return run.status === 0 && run.stderr === '' && !run.stdout.split('\0').some((entry) => LINTABLE.test(entry))
}

/** True when the bin has nothing to say, so it is not started. An event that names no file, or deletes one, is always the bin's. */
function idle(at) {
  if (process.env.BASALT_CWD) return false
  if (event === 'stop') return clean(at)
  if (event !== 'pre-edit' && event !== 'post-edit') return false
  if (at.files.length === 0 || /^\*\*\* Delete File: /m.test(String(input?.tool_input?.command ?? ''))) return false
  return !at.files.some((file) => matters(at, file))
}

const CHART = /basalt-ui\/(?:charts|astro\/mdx\/Chart)|<(?:CartesianChart|Lines|Bars|Sparkline|MiniBars|Heatmap|BandStrip|IntervalTrack|Strips|Treemap|Sankey|Waffle|Gauge|Scatter|Waterfall|RangeNavigator)\b/

/** What the event writes: whole content, replacement text or a patch body. A new file has nothing else to read. */
function written() {
  const { content, new_string: next, edits, command } = input?.tool_input ?? {}
  return [content, next, command, ...(Array.isArray(edits) ? edits.map((e) => e?.new_string) : [])].join('\n')
}

/** Names the skills to load, on the first edit of a UI file under a declared root. */
function route({ install, files, roots, profiles, agents, marketing, design }) {
  const refused = event === 'pre-edit' ? marker(install, 'refused') : null
  if (refused !== null && existsSync(refused)) return
  const ui = files.flatMap((abs) => {
    if (!/\.(?:tsx|jsx|astro|css)$/.test(abs)) return []
    const rel = relative(real(install), real(abs)).split(sep).join('/')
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
    tell(install, 'landing', `basalt hook: this path sells (\`marketing\` in .basalt/manifest.json). Load the basalt-landing skill before writing it. Where sources disagree the order is ${design}, then the owner's verdicts and the reference pages the brief names, then the basalt rules. The owner's verdict passes the page.`)
  }
  // A site-only install places the site skill and reviewer alone, so it names no other.
  if (profiles.every((p) => p === 'site' || p === 'tokens')) {
    return tell(install, 'route', `basalt hook: this is a basalt-ui site. Load the basalt-site skill before writing UI. The page is done when its Verify list passes${agents ? ' and basalt-site-reviewer has scored the shot frames' : ''}.`)
  }
  const draws = ({ abs }) => !abs.endsWith('.css') && (CHART.test(written()) || (existsSync(abs) && CHART.test(readFileSync(abs, 'utf8'))))
  const more = [
    ...(ui.some(draws) ? ['This file draws a chart: load basalt-charts too.'] : []),
    ...(ui.some((f) => f.profile === 'site' && f.abs.endsWith('.astro')) ? ['This is a site page: load basalt-site too.'] : []),
  ]
  tell(install, 'route', ['basalt hook: this is a basalt-ui app. Load the basalt-design skill before writing UI.', ...more, `The page is done when basalt-design's Done list passes (gates, shot frames${agents ? ', basalt-design-reviewer' : ''}).`].join(' '))
}

/** A note that cannot be built never costs the lint run. */
function hint(at) {
  try {
    route(at)
  } catch {}
}

/** The local bin: beside each declared root's package (the isolated linker), then at the install. */
function findBin({ install, roots }) {
  for (const root of [...roots, '.']) {
    for (let at = join(install, root); ; at = dirname(at)) {
      if (existsSync(join(at, 'node_modules/.bin/basalt-ui'))) return join(at, 'node_modules/.bin/basalt-ui')
      if (at === install || dirname(at) === at) break
    }
  }
  return null
}

/** One install's answer to the event, about the files it owns. */
function answer(install, files, raw) {
  const at = { install, files, roots: [], managed: {}, profiles: [], agents: true, marketing: [], design: 'DESIGN.md' }
  try {
    const manifest = JSON.parse(readFileSync(join(install, '.basalt/manifest.json'), 'utf8'))
    const listed = Object.entries(manifest.roots ?? {})
    const declared = listed.length > 0 ? listed : [['src', manifest.profile]]
    at.roots = declared.map(([r]) => r.replace(/^(?:\.\/)+|\/+$/g, '') || '.')
    at.managed = manifest.managed ?? {}
    at.profiles = declared.map(([, profile]) => profile)
    // Pi reads no subagent file, so its install names no reviewer.
    at.agents = (manifest.harnesses ?? ['claude-code']).some((h) => h !== 'pi')
    // Paths inside a site root whose pages sell.
    at.marketing = (manifest.marketing ?? []).map((path) => path.replace(/^(?:\.\/)+|\/+$/g, ''))
    if (typeof manifest.design === 'string') at.design = manifest.design
  } catch (error) {
    return allow(at, `the manifest could not be read (${error instanceof Error ? error.message : String(error)})`)
  }
  const bin = findBin(at)
  if (bin === null) return allow(at, 'basalt-ui is not installed')
  if (idle(at)) {
    hint(at)
    return { status: 0, stderr: '' }
  }
  // BASALT_CWD relocates the session's own install; another install is read from its own directory.
  const env = install === project ? process.env : { ...process.env, BASALT_CWD: undefined }
  const run = spawnSync(bin, ['lint', '--hook', event], { input: raw, cwd: install, env, encoding: 'utf8' })
  if (run.error || ![0, 2].includes(run.status)) {
    return allow(at, `basalt-ui lint did not run (${run.error?.code ?? `exit ${run.status}`})`)
  }
  hint(at)
  if (install === project) return { status: run.status, stderr: run.stderr }
  // A finding names its file from the install; the model reads it from the session's project.
  const from = inProject(install)
  const stderr = run.stderr.replace(/^[^\n:]+(?=:\d+ )/gm, (file) => (existsSync(join(install, file)) ? `${from}/${file}` : file))
  return { status: run.status, stderr }
}

/** The installs to ask, each with its edited files. An edit of another install is kept for the stop. */
function installs() {
  const list = sessionFile(project, 'installs')
  if (event === 'stop') {
    let kept = ''
    try {
      kept = readFileSync(list, 'utf8')
    } catch {} // no session, or no edit outside this install
    const others = new Set(kept.split('\n').filter((dir) => dir !== '' && existsSync(join(dir, '.basalt/manifest.json'))))
    return new Map([project, ...others].map((dir) => [dir, []]))
  }
  const byInstall = new Map()
  for (const file of editedFiles()) {
    const install = owner(file)
    byInstall.set(install, [...(byInstall.get(install) ?? []), file])
  }
  for (const install of byInstall.keys()) {
    if (install === project || list === null) continue
    try {
      mkdirSync(markers, { recursive: true })
      appendFileSync(list, `${install}\n`)
    } catch {} // the edit is still answered, only the stop misses this install
  }
  return byInstall.size > 0 ? byInstall : new Map([[project, []]])
}

let raw = ''
try {
  raw = readFileSync(0, 'utf8')
  // The bin answers an event that is not JSON.
  input = JSON.parse(raw)
} catch {}
const answers = [...installs()].map(([install, files]) => answer(install, files, raw))
end(Math.max(...answers.map((a) => a.status)), answers.map((a) => a.stderr).join(''))
