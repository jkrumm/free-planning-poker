// size-limit's checks for the room app (make size-room, after its build): the static entry against its budget and each
// of its files, so the output names what the total is made of, then what loads before the name field and before the first seat. What counts:
// scripts/budget.ts.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  ENTRY_LIMIT,
  entryFiles,
  FIRST_SEAT_LIMIT,
  firstSeatFiles,
  NAME_FIELD_LIMIT,
  nameFieldFiles,
} from './scripts/budget.ts'

const shell = join(import.meta.dirname, 'dist/index.html')
if (!existsSync(shell)) throw new Error('apps/room/dist is not built')
const files = entryFiles(readFileSync(shell, 'utf8'))
if (files.length === 0)
  throw new Error('the shell loads no script: the budget would measure nothing')
const manifest = JSON.parse(readFileSync(join(import.meta.dirname, 'dist/.vite/manifest.json')))
const firstSeat = firstSeatFiles(manifest)
const nameField = nameFieldFiles(manifest)

// oxlint-disable-next-line import/no-default-export -- size-limit reads the default export
export default [
  {
    name: `room entry, ${files.length} files`,
    path: files.map((file) => `dist/${file}`),
    gzip: true,
    limit: ENTRY_LIMIT,
  },
  ...files.map((file) => ({ name: `  ${file}`, path: `dist/${file}`, gzip: true })),
  {
    name: `room to the name field, ${nameField.length} files`,
    path: nameField.map((file) => `dist/${file}`),
    gzip: true,
    limit: NAME_FIELD_LIMIT,
  },
  {
    name: `room to the first seat, ${firstSeat.length} files`,
    path: firstSeat.map((file) => `dist/${file}`),
    gzip: true,
    limit: FIRST_SEAT_LIMIT,
  },
]
