#!/usr/bin/env bun
/**
 * The size gate (docs/v9/evidence/budgets.md): runs size-limit over one app's `.size-limit.js`, prints one line per
 * check with its gzip size and its limit, and exits 1 over a limit. `bun scripts/budgets/size.ts apps/room`.
 */
import { join, resolve } from 'node:path'
import { blockedNames } from './blocked-names.ts'

type Check = { name: string; passed?: boolean; size: number; sizeLimit?: number }

const app = process.argv[2]
if (app === undefined) throw new Error('usage: size.ts <app directory>')
const directory = resolve(import.meta.dir, '../..', app)

const run = Bun.spawn(
  [process.execPath, '--bun', join(directory, 'node_modules/.bin/size-limit'), '--json'],
  { cwd: directory, stdout: 'pipe', stderr: 'inherit' },
)
const output = await new Response(run.stdout).text()
const code = await run.exited
if (!output.trimStart().startsWith('['))
  throw new Error(`size-limit (${app}) exited ${code} with no result:\n${output}`)
const checks = JSON.parse(output) as Check[]

const kB = (bytes: number) => `${(bytes / 1000).toFixed(2)} kB`
console.log(`size budgets of ${app} (gzip)`)
for (const check of checks) {
  const limit =
    check.sizeLimit === undefined
      ? ''
      : ` / limit ${kB(check.sizeLimit)}  ${check.passed === true ? 'ok' : 'OVER'}`
  console.log(`  ${check.name}: ${kB(check.size)}${limit}`)
}
const blocked = blockedNames([...new Bun.Glob('dist/**/*.js').scanSync(directory)].toSorted())
for (const file of blocked) console.log(`  ${file}: a content blocker refuses this file name  FAIL`)
process.exit(blocked.length > 0 ? 1 : code)
