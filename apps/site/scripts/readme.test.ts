// The repository's README is a landing page too (docs/v9/UX.md, Being found): what it repeats from elsewhere stays equal.
import { expect, test } from 'bun:test'
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { commandsOf, selfHostingPage } from './page-commands.ts'

const root = join(import.meta.dir, '..', '..', '..')
const readme = readFileSync(join(root, 'README.md'), 'utf8')

test("the README's self-hosting commands are the page's", () => {
  const page = commandsOf(readFileSync(selfHostingPage, 'utf8'), 'start')
  expect(readme).toContain(`\`\`\`bash\n${page}\`\`\``)
})

test("the README's recording stays under 500 kB", () => {
  expect(readme).toContain('](docs/img/round.webp)')
  expect(statSync(join(root, 'docs', 'img', 'round.webp')).size).toBeLessThanOrEqual(500_000)
})
