import { expect, test } from 'bun:test'
import { blockedNames } from './blocked-names.ts'

test('a built script named after the tracker is named, whatever its directory and hash', () => {
  const built = [
    '_astro/umami.CpuaJb5T.js',
    'assets/umami-script-CJLHVIcA.js',
    'assets/door-Cdc4IUhl.js',
  ]
  expect(blockedNames(built)).toEqual([
    '_astro/umami.CpuaJb5T.js',
    'assets/umami-script-CJLHVIcA.js',
  ])
})

test('a map, which no browser asks for, is not', () => {
  expect(blockedNames(['assets/umami-CJLHVIcA.js.map'])).toEqual([])
})
