/**
 * `make parity`: stage 3's exit (docs/v9/PLAN.md), run again at the cutover. Probes PARITY_BASE over HTTP (probe.ts)
 * with the v1 paths of urls.json, then plays the activation funnel once and reads it from Umami (funnel.e2e.ts).
 * PARITY_FUNNEL=0 leaves the funnel out, for a host with no room app or no Umami. Exit 1 on any failure.
 */
import { probe } from './probe.ts'
import urls from './urls.json'

const base = process.env['PARITY_BASE'] || 'https://next.free-planning-poker.com'
const room = `/room/${100_000 + Math.floor(Math.random() * 900_000)}`

console.log(`parity: ${base}`)
const checks = await probe(base, urls, room)
for (const { path, failures } of checks)
  console.log(failures.length === 0 ? `ok    ${path}` : `FAIL  ${path}: ${failures.join('; ')}`)
const failed = checks.filter((check) => check.failures.length > 0).length
console.log(`probe: ${checks.length - failed} of ${checks.length} addresses pass`)

let funnel = 0
if (process.env['PARITY_FUNNEL'] === '0') console.log('funnel: left out (PARITY_FUNNEL=0)')
else {
  const child = Bun.spawn(
    ['e2e/node_modules/.bin/playwright', 'test', '-c', 'e2e/parity/playwright.config.ts'],
    { env: { ...process.env, PARITY_BASE: base }, stdout: 'inherit', stderr: 'inherit' },
  )
  funnel = await child.exited
}

process.exit(failed === 0 && funnel === 0 ? 0 : 1)
