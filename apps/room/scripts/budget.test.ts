import { describe, expect, test } from 'bun:test'
import { firstSeatFiles, type Manifest, nameFieldFiles } from './budget.ts'

const chunk = (file: string, imports: readonly string[] = []) => ({ file, imports })
const build: Manifest = {
  'index.html': chunk('index.js', ['_react.js']),
  '_react.js': chunk('react.js'),
  'src/routes/room.$slug.tsx?tsr-split=component': chunk('room.js', ['_react.js']),
  'src/routes/room.$slug.index.tsx?tsr-split=component': chunk('table-route.js'),
  'src/shell/room-shell.tsx': chunk('shell.js'),
  'src/shell/table-stage.tsx': chunk('stage.js', ['_react.js']),
  '../../packages/table/src/entry.tsx': chunk('table.js'),
  'src/catalogues/en.ts': chunk('en.js'),
  'src/catalogues/de.ts': chunk('de.js'),
  'src/shell/sheets.tsx': chunk('sheets.js'),
}

describe('what loads before the first seat', () => {
  test('is the roots with their static imports, each file once, and nothing on demand', () => {
    expect(firstSeatFiles(build)).toEqual([
      'en.js',
      'index.js',
      'react.js',
      'room.js',
      'shell.js',
      'stage.js',
      'table-route.js',
      'table.js',
    ])
  })

  test('a root the build no longer names is an error, not a smaller figure', () => {
    const { '../../packages/table/src/entry.tsx': _gone, ...moved } = build
    expect(() => firstSeatFiles(moved)).toThrow('packages/table/src/entry.tsx')
  })
})

describe('what loads before the name field', () => {
  test('is the entry, the room address and one catalogue: not the room, not the table', () => {
    expect(nameFieldFiles(build)).toEqual([
      'en.js',
      'index.js',
      'react.js',
      'room.js',
      'table-route.js',
    ])
  })

  test('a static import of the table on the way there is an error', () => {
    const leaky = {
      ...build,
      'src/routes/room.$slug.tsx?tsr-split=component': chunk('room.js', [
        '../../packages/table/src/entry.tsx',
      ]),
    }
    expect(() => nameFieldFiles(leaky)).toThrow('before the name field')
  })
})
