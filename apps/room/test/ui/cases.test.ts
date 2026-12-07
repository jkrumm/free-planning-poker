/**
 * What `check-fast` can hold of the interface harness without a browser: every screenshot has its baseline and no
 * baseline is left over, a pattern selects by name, and the image is the Playwright the tests are written against.
 */
import { expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { CASES, nameOf, selectCases, STATES, STATUSES } from './cases.ts'

const root = join(import.meta.dirname, '../../../..')
const json = (path: string) =>
  JSON.parse(readFileSync(join(root, path), 'utf8')) as { devDependencies: Record<string, string> }

test('every case has a name of its own and the baselines are exactly the screenshot cases', () => {
  const names = CASES.map(nameOf)
  expect(new Set(names).size).toBe(names.length)
  const baselines = join(import.meta.dirname, 'baselines')
  expect(existsSync(baselines)).toBe(true)
  expect(readdirSync(baselines).toSorted()).toEqual(
    CASES.filter((item) => item.shot)
      .map((item) => `${nameOf(item)}.png`)
      .toSorted(),
  )
})

test('every state has a case, the name field and every connection status among them', () => {
  expect(new Set(CASES.map((item) => item.state))).toEqual(new Set(STATES))
  for (const status of STATUSES)
    expect(STATES.map((state) => state.name)).toContain(`status-${status}`)
})

const names = (pattern: string) => selectCases(CASES, pattern).map(nameOf)

test('STATES selects by a part of the name or by a glob', () => {
  expect(names('status-gone').toSorted()).toEqual([
    'room--status-gone--1280--dark',
    'room--status-gone--1280--light',
    'room--status-gone--1920--dark',
    'room--status-gone--1920--light',
    'room--status-gone--360--dark',
    'room--status-gone--360--light',
    'room--status-gone--360--light--es',
    'room--status-gone--360--light--fr',
    'room--status-gone--360--light--pseudo',
    'room--status-gone--360--light--pt-BR',
    'room--status-gone--360--light--zh',
  ])
  expect(names('home--list--1280--*').toSorted()).toEqual([
    'home--list--1280--dark',
    'home--list--1280--light',
  ])
  expect(names('no-such-state')).toEqual([])
  expect(selectCases(CASES, '')).toBe(CASES)
})

test('the step image builds on the pinned image', () => {
  const pinned = readFileSync(join(import.meta.dirname, 'image'), 'utf8').trim()
  const dockerfile = readFileSync(join(import.meta.dirname, 'step.Dockerfile'), 'utf8')
  expect(dockerfile).toContain(`\nFROM ${pinned}\n`)
})

test('the pinned image holds the Playwright version the room and e2e use', () => {
  const pinned = readFileSync(join(import.meta.dirname, 'image'), 'utf8').trim()
  const image = /^mcr\.microsoft\.com\/playwright:v([\d.]+)-noble@sha256:[0-9a-f]{64}$/.exec(pinned)
  expect(image?.[1]).toBe(json('apps/room/package.json').devDependencies['@playwright/test']!)
  expect(image?.[1]).toBe(json('e2e/package.json').devDependencies['@playwright/test']!)
})
