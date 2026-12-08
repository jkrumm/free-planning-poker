/**
 * What `check-fast` can hold of the interface harness without a browser: every screenshot has its baseline and no
 * baseline is left over, a pattern selects by name, and the image is the Playwright the tests are written against.
 */
import { expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  ALL_CASES,
  nameOf,
  PR_LANGUAGE_STATES,
  pullRequestCases,
  selectCases,
  STATES,
  STATUSES,
  SWEPT,
} from './cases.ts'

const root = join(import.meta.dirname, '../../../..')
const json = (path: string) =>
  JSON.parse(readFileSync(join(root, path), 'utf8')) as { devDependencies: Record<string, string> }

test('every case has a name of its own and the baselines are exactly the screenshot cases', () => {
  const names = ALL_CASES.map(nameOf)
  expect(new Set(names).size).toBe(names.length)
  const baselines = join(import.meta.dirname, 'baselines')
  expect(existsSync(baselines)).toBe(true)
  expect(readdirSync(baselines).toSorted()).toEqual(
    ALL_CASES.filter((item) => item.shot)
      .map((item) => `${nameOf(item)}.png`)
      .toSorted(),
  )
})

test('every state has a case, the name field and every connection status among them', () => {
  expect(new Set(ALL_CASES.map((item) => item.state))).toEqual(new Set(STATES))
  for (const status of STATUSES)
    expect(STATES.map((state) => state.name)).toContain(`status-${status}`)
})

const names = (pattern: string) => selectCases(ALL_CASES, pattern).map(nameOf)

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
  expect(selectCases(ALL_CASES, '')).toBe(ALL_CASES)
})

test("the pull request's set is the screenshot cases and four translated languages on five states: 270 to 290 cases, every baseline kept", () => {
  const names = pullRequestCases(ALL_CASES).map(nameOf)
  expect(names.length).toBeGreaterThanOrEqual(270)
  expect(names.length).toBeLessThanOrEqual(290)
  for (const item of ALL_CASES.filter((each) => each.shot)) expect(names).toContain(nameOf(item))
})

test("the pull request's set keeps every screenshot case and drops every other case outside its language states", () => {
  const wanted = PR_LANGUAGE_STATES.flatMap((state) =>
    SWEPT.filter((locale) => locale !== 'pseudo').map(
      (locale) => `${state}--360--light--${locale}`,
    ),
  )
  expect(wanted).toHaveLength(20)
  expect(ALL_CASES.map(nameOf)).toEqual(expect.arrayContaining(wanted))
  expect(pullRequestCases(ALL_CASES).map(nameOf)).toEqual(
    ALL_CASES.filter((item) => item.shot || wanted.includes(nameOf(item))).map(nameOf),
  )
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
