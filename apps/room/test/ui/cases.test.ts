/**
 * What `check-fast` can hold of the interface harness without a browser: every screenshot has its baseline and no
 * baseline is left over, a pattern selects by name, and the image is the Playwright the tests are written against.
 */
import { expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  ALL_CASES,
  matchesStates,
  nameOf,
  PR_LANGUAGE_STATES,
  pullRequestCases,
  selectCases,
  STATES,
  STATUSES,
  SWEPT,
} from './cases.ts'
import { resultName, resultNames, SHOTS as RESULT_SHOTS } from './result-cases.ts'

const root = join(import.meta.dirname, '../../../..')
const json = (path: string) =>
  JSON.parse(readFileSync(join(root, path), 'utf8')) as { devDependencies: Record<string, string> }

test('every case has a name of its own and the baselines are exactly the screenshot cases', () => {
  const names = ALL_CASES.map(nameOf)
  expect(new Set(names).size).toBe(names.length)
  const baselines = join(import.meta.dirname, 'baselines')
  expect(existsSync(baselines)).toBe(true)
  expect(readdirSync(baselines).toSorted()).toEqual(
    [
      ...ALL_CASES.filter((item) => item.shot).map((item) => `${nameOf(item)}.png`),
      ...RESULT_SHOTS.map(([scenario, size, theme]) => `${resultName(scenario, size, theme)}.png`),
    ].toSorted(),
  )
})

test('every state has a case, the name field and every connection status among them', () => {
  expect(new Set(ALL_CASES.map((item) => item.state))).toEqual(new Set(STATES))
  for (const status of STATUSES)
    expect(STATES.map((state) => state.name)).toContain(`status-${status}`)
})

const names = (pattern: string) => selectCases(ALL_CASES, pattern).map(nameOf)

test('a result name is selected by STATES as a case is, and only in a mode that runs it', () => {
  const light = 'result--9-split-reveal--360x640--light'
  expect(matchesStates(light, 'result--9-split')).toBe(true)
  expect(matchesStates(light, 'result--*--360x640--light')).toBe(true)
  expect(resultNames(false)).toContain(light)
  expect(resultNames(false)).not.toContain('result--2-split-reveal--360x640--dark')
  expect(resultNames(true)).toContain('result--2-split-reveal--360x640--dark')
})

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

test("the pull request's set leaves the status shots at 1920 px, the contrast shot and a failing line to the nightly: 310 to 350 cases, every other baseline kept", () => {
  const names = new Set(pullRequestCases(ALL_CASES).map(nameOf))
  // 327 since the layout matrix (docs/v9/evidence/room-layout.md): a shot per viewport and state of the round; 334 with
  // the screen of an address no room holds; 349 with the join screen and the rooms as tables; 350 is full.
  expect(names.size).toBeGreaterThanOrEqual(310)
  expect(names.size).toBeLessThanOrEqual(350)
  const left = ALL_CASES.filter((item) => item.shot && !names.has(nameOf(item))).map(nameOf)
  expect(left.toSorted()).toEqual(
    [
      'room--9-split-reveal--1280--light--contrast',
      'room--late-vote--1280--light',
      'room--late-vote--390--light',
      'room--lost-line--1280--light',
      'room--lost-line--390--light',
      'room--slow--1280--light',
      'room--slow--390--light',
      ...STATUSES.flatMap((status) =>
        ['dark', 'light'].map((theme) => `room--status-${status}--1920--${theme}`),
      ),
    ].toSorted(),
  )
})

test("the pull request's set drops every case without a screenshot outside its language states", () => {
  const wanted = PR_LANGUAGE_STATES.flatMap((state) =>
    SWEPT.filter((locale) => locale !== 'pseudo').map(
      (locale) => `${state}--360--light--${locale}`,
    ),
  )
  expect(wanted).toHaveLength(20)
  expect(ALL_CASES.map(nameOf)).toEqual(expect.arrayContaining(wanted))
  const kept = pullRequestCases(ALL_CASES).filter((item) => !item.shot)
  expect(kept.map(nameOf).toSorted()).toEqual(wanted.toSorted())
})

test('each step image builds on the pinned image', () => {
  const pinned = readFileSync(join(import.meta.dirname, 'image'), 'utf8').trim()
  for (const path of [
    join(import.meta.dirname, 'step.Dockerfile'),
    join(import.meta.dirname, '../../../../e2e/step.Dockerfile'),
  ])
    expect(readFileSync(path, 'utf8')).toContain(`\nFROM ${pinned}\n`)
})

test('the pinned image holds the Playwright version the room and e2e use', () => {
  const pinned = readFileSync(join(import.meta.dirname, 'image'), 'utf8').trim()
  const image = /^mcr\.microsoft\.com\/playwright:v([\d.]+)-noble@sha256:[0-9a-f]{64}$/.exec(pinned)
  expect(image?.[1]).toBe(json('apps/room/package.json').devDependencies['@playwright/test']!)
  expect(image?.[1]).toBe(json('e2e/package.json').devDependencies['@playwright/test']!)
})
