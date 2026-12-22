// size-limit's checks for the site (make size-site, after its build): one per page and distinct script text, over all
// five outputs of the build. The fixture builds carry Umami's tags, as a production deploy with analytics does.
// What counts: scripts/page-scripts.ts.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { pageScripts, SCRIPT_LIMIT } from './scripts/page-scripts.ts'

const dist = join(import.meta.dirname, 'dist')
const OUTPUTS = ['production', 'beta', 'published', 'fixture-production', 'fixture-beta']
const work = join(dist, '.budget')
rmSync(work, { recursive: true, force: true })
mkdirSync(work, { recursive: true })

/** "page + script text" to the outputs that hold it. */
const checks = new Map()
for (const output of OUTPUTS) {
  const root = join(dist, output)
  if (!existsSync(root)) throw new Error(`no build at ${root}: run make site`)
  const read = (path) => {
    const file = join(root, path)
    return existsSync(file) ? readFileSync(file, 'utf8') : undefined
  }
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue
    const page = relative(root, join(entry.parentPath, entry.name))
    const scripts = pageScripts(read(page), read)
    const key = `${page}\0${scripts}`
    const check = checks.get(key) ?? { page, scripts, outputs: [] }
    check.outputs.push(output)
    checks.set(key, check)
  }
}
if (checks.size === 0) throw new Error('the build holds no page: the budget would measure nothing')

// oxlint-disable-next-line import/no-default-export -- size-limit reads the default export
export default [...checks.values()]
  .toSorted((a, b) => a.page.localeCompare(b.page))
  .map((check, index) => {
    const file = `dist/.budget/${index}.js`
    writeFileSync(join(import.meta.dirname, file), check.scripts)
    return {
      name: `${check.page} (${check.outputs.join(', ')})`,
      path: file,
      gzip: true,
      limit: SCRIPT_LIMIT,
    }
  })
