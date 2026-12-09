import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkTimes, hostSlack, parseJunit } from './unit-times.ts'

// A file's suite as bun writes it with --parallel: name and file are the path, a describe block's suite nests inside.
const suite = (file: string, time: string) =>
  [
    `  <testsuite name="${file}" file="${file}" tests="1" failures="0" time="${time}" hostname="h">`,
    `    <testsuite name="a block" file="${file}" line="3" tests="1" failures="0" time="9.9" hostname="h">`,
    '    </testsuite>',
    '  </testsuite>',
  ].join('\n')

const report = (...suites: string[]) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<testsuites name="bun test" time="20">',
    ...suites,
    '</testsuites>',
  ].join('\n')

const EXEMPT = { 'src/exempt.test.ts': 8 }
const XML = report(
  suite('src/slow.test.ts', '3.4'),
  suite('src/quick.test.ts', '2.9'),
  suite('src/exempt.test.ts', '8'),
)

describe('the unit tier times', () => {
  test('reads one time per file, not those of its describe blocks', () => {
    expect(parseJunit(XML)).toEqual([
      { file: 'src/slow.test.ts', seconds: 3.4 },
      { file: 'src/quick.test.ts', seconds: 2.9 },
      { file: 'src/exempt.test.ts', seconds: 8 },
    ])
  })

  test('fails a file over 3 s and slow again alone, passes the others and the exempt one at its ceiling', () => {
    const rerun: string[] = []
    const failures = checkTimes({
      xml: XML,
      exempt: EXEMPT,
      slack: 1,
      rerun: (file) => {
        rerun.push(file)
        return 3.2
      },
    })
    expect(failures).toEqual(['src/slow.test.ts: 3.2 s (limit 3 s)'])
    expect(rerun).toEqual(['src/slow.test.ts'])
  })

  test('passes a file that is under its limit alone: the host was loaded', () => {
    expect(checkTimes({ xml: XML, exempt: EXEMPT, slack: 1, rerun: () => 1.2 })).toEqual([])
  })

  test('holds an exempt file to its ceiling', () => {
    const xml = report(suite('src/exempt.test.ts', '8.5'))
    expect(checkTimes({ xml, exempt: EXEMPT, slack: 1, rerun: () => 8.4 })).toEqual([
      'src/exempt.test.ts: 8.4 s (limit 8 s)',
    ])
  })

  test('multiplies the limit on a host with more processes than cores, and in CI', () => {
    expect(hostSlack({ ci: false, load: 4, cores: 12 })).toBe(1)
    expect(hostSlack({ ci: false, load: 9, cores: 12 })).toBe(1.5)
    expect(hostSlack({ ci: false, load: 30, cores: 12 })).toBe(5)
    expect(hostSlack({ ci: true, load: 1, cores: 4 })).toBe(3)
    expect(checkTimes({ xml: XML, exempt: EXEMPT, slack: 2.5, rerun: () => 7 })).toEqual([])
    expect(checkTimes({ xml: XML, exempt: EXEMPT, slack: 1.1, rerun: () => 3.4 })).toEqual([
      'src/slow.test.ts: 3.4 s (limit 3 s, × 1.1 on this host)',
    ])
  })

  test('fails a file whose second run fails, with the time of the first', () => {
    expect(checkTimes({ xml: XML, exempt: EXEMPT, slack: 1, rerun: () => undefined })).toEqual([
      'src/slow.test.ts: 3.4 s (limit 3 s), and its run alone failed',
    ])
  })

  test('fails a report that names no file, so a changed format cannot pass', () => {
    expect(checkTimes({ xml: report(), exempt: EXEMPT, slack: 1, rerun: () => 0 })).toEqual([
      'the report names no test file',
    ])
  })

  const script = (xml: string, stepHost = false) => {
    const dir = mkdtempSync(join(tmpdir(), 'fpp-unit-times-'))
    try {
      const path = join(dir, 'unit.xml')
      writeFileSync(path, xml)
      // The environment is the test's own, so that this file passes on a step host too (where the variable is set).
      const { FACTORY_STEP_CORES: _stepCores, ...env } = process.env
      return Bun.spawnSync([process.execPath, join(import.meta.dir, 'unit-times.ts'), path], {
        env: stepHost ? { ...env, FACTORY_STEP_CORES: '4' } : env,
      })
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }

  test('the script exits 1 and names the slow file and its time', () => {
    // No such file, so its run alone fails at once.
    const run = script(report(suite('scripts/no-such-file.test.ts', '340')))
    expect(run.exitCode).toBe(1)
    expect(run.stderr.toString()).toContain('scripts/no-such-file.test.ts: 340.0 s (limit 3 s')
  })

  test('the script skips the limits on a step host, whose speed it cannot know', () => {
    const run = script(report(suite('scripts/no-such-file.test.ts', '340')), true)
    expect(run.exitCode).toBe(0)
    expect(run.stdout.toString()).toContain('skipped on a step host')
  })

  test('the script exits 0 when every file is within the limit', () => {
    expect(script(report(suite('scripts/quick.test.ts', '2.9'))).exitCode).toBe(0)
  })
})
