// The repository's README is a landing page too (docs/v9/UX.md, Being found): what it repeats from elsewhere stays equal.
import { expect, test } from 'bun:test'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { commandsOf, selfHostingPage } from './page-commands.ts'

const root = join(import.meta.dir, '..', '..', '..')
const readme = readFileSync(join(root, 'README.md'), 'utf8')

test("the README's self-hosting commands are the page's", () => {
  const page = commandsOf(readFileSync(selfHostingPage, 'utf8'), 'start')
  expect(readme).toContain(`\`\`\`bash\n${page}\`\`\``)
})

test('each of the five promises links a proof that is there', () => {
  const section = readme.split('## Five promises you can check')[1]!.split('\n## ')[0]!
  const promises = section.split('\n').filter((line) => line.startsWith('- **'))
  expect(promises).toHaveLength(5)
  for (const promise of promises) {
    const links = [...promise.matchAll(/\]\(([^)]+)\)/g)].map(([, target]) => target!)
    expect(links.length, promise).toBeGreaterThan(0)
    for (const target of links.filter((link) => !link.startsWith('https://')))
      expect(existsSync(join(root, target)), target).toBe(true)
  }
})

test("the README's recording stays under 500 kB", () => {
  expect(readme).toContain('](docs/img/round.webp)')
  expect(statSync(join(root, 'docs', 'img', 'round.webp')).size).toBeLessThanOrEqual(500_000)
})
