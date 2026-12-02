// Managed by basalt-ui: `basalt-ui sync` rewrites this file. A harness hook calls it as `node hook.mjs <event>`.
// The protocol is frozen: the event JSON on stdin, exit 0 allows, 2 blocks with stderr to the model, anything else allows.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const event = process.argv[2] ?? ''
// The install is the directory above this file's .basalt/, whichever harness ran it from wherever.
const project = dirname(dirname(fileURLToPath(import.meta.url)))
let roots = []

/** A guard that cannot run allows the edit and says so once: a broken release never stops every edit. */
function allow(why) {
  process.stderr.write(`basalt hook: ${why}, so the edit is allowed. Install the dependencies, then run basalt-ui doctor.\n`)
  process.exit(0)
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
  const manifest = JSON.parse(readFileSync(join(project, '.basalt/manifest.json'), 'utf8'))
  roots = Object.keys(manifest.roots ?? {}).map((r) => r.replace(/^(?:\.\/)+|\/+$/g, '') || '.')
} catch (error) {
  allow(`the manifest could not be read (${error instanceof Error ? error.message : String(error)})`)
}
const bin = findBin()
if (bin === null) allow('basalt-ui is not installed')
const run = spawnSync(bin, ['lint', '--hook', event], { input: raw, cwd: project, encoding: 'utf8' })
if (run.error || ![0, 2].includes(run.status)) {
  allow(`basalt-ui lint did not run (${run.error?.code ?? `exit ${run.status}`})`)
}
process.stderr.write(run.stderr)
process.exit(run.status)
