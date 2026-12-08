import { describe, expect, test } from 'bun:test'
import { firstSeatFiles, type Manifest } from './budget.ts'

const chunk = (file: string, imports: readonly string[] = []) => ({ file, imports })
const build: Manifest = {
  'index.html': chunk('index.js', ['_react.js']),
  '_react.js': chunk('react.js'),
  'src/routes/room.$slug.tsx?tsr-split=component': chunk('room.js', ['_react.js']),
  'src/routes/room.$slug.index.tsx?tsr-split=component': chunk('table-route.js'),
  'src/shell/registry.ts': chunk('registry.js'),
  '../../packages/table/src/entry.tsx': chunk('table.js'),
  '../../packages/i18n/locales/app/en.po': chunk('en.js'),
  '../../packages/i18n/locales/app/de.po': chunk('de.js'),
  'src/shell/sheets.tsx': chunk('sheets.js'),
}

describe('what loads before the first seat', () => {
  test('is the roots with their static imports, each file once, and nothing on demand', () => {
    expect(firstSeatFiles(build)).toEqual([
      'en.js',
      'index.js',
      'react.js',
      'registry.js',
      'room.js',
      'table-route.js',
      'table.js',
    ])
  })

  test('a root the build no longer names is an error, not a smaller figure', () => {
    const { 'src/shell/registry.ts': _gone, ...moved } = build
    expect(() => firstSeatFiles(moved)).toThrow('src/shell/registry.ts')
  })
})
