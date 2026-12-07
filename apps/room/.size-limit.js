// size-limit's checks for the room app (make size-room, after its build): the static entry against its budget, then
// each of its files, so the output names what the total is made of. What counts: scripts/budget.ts.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ENTRY_LIMIT, entryFiles } from './scripts/budget.ts'

const shell = join(import.meta.dirname, 'dist/index.html')
if (!existsSync(shell)) throw new Error('apps/room/dist is not built')
const files = entryFiles(readFileSync(shell, 'utf8'))
if (files.length === 0)
  throw new Error('the shell loads no script: the budget would measure nothing')

// oxlint-disable-next-line import/no-default-export -- size-limit reads the default export
export default [
  {
    name: `room entry, ${files.length} files`,
    path: files.map((file) => `dist/${file}`),
    gzip: true,
    limit: ENTRY_LIMIT,
  },
  ...files.map((file) => ({ name: `  ${file}`, path: `dist/${file}`, gzip: true })),
]
