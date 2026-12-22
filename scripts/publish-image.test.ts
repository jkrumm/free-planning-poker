import { expect, test } from 'bun:test'

const read = (path: string) => Bun.file(new URL(`../${path}`, import.meta.url)).text()

type Workflow = { on: { push: { paths?: string[] } } }
const workflow = Bun.YAML.parse(await read('.github/workflows/publish-image.yml')) as Workflow
const paths = workflow.on.push.paths ?? []

/** Whether a push that changes this file publishes: the last matching pattern decides, as GitHub reads the list. */
function publishes(file: string): boolean {
  let matched = false
  for (const pattern of paths) {
    const negated = pattern.startsWith('!')
    if (new Bun.Glob(negated ? pattern.slice(1) : pattern).match(file)) matched = !negated
  }
  return matched
}

/** What the Dockerfile copies from the build context, a directory as a file inside it. */
const copied = [...(await read('apps/api/Dockerfile')).matchAll(/^COPY (?!--from)(.+)$/gm)]
  .flatMap((line) => line[1]!.trim().split(/\s+/).slice(0, -1))
  .map((source) => (/\.[a-z]+$/.test(source) ? source : `${source}/src/file.ts`))

test('a change to anything the image copies publishes it', () => {
  expect(copied).toContain('bun.lock')
  const inputs = [...copied, '.dockerignore', 'apps/api/Dockerfile', '.github/docker-mirror.sh']
  expect(inputs.filter((file) => !publishes(file))).toEqual([])
})

test('the icons beside the room publish it', () => {
  expect(publishes('apps/site/public/favicon.svg')).toBe(true)
  expect(publishes('apps/site/public/favicon.ico')).toBe(true)
})

test('a documentation or test commit publishes nothing', () => {
  const others = [
    'AGENTS.md',
    'docs/development.md',
    'apps/api/AGENTS.md',
    'packages/table/AGENTS.md',
    'packages/room-core/src/kernel.test.ts',
    'apps/site/src/pages/index.astro',
    'e2e/suite/round.e2e.ts',
    'CHANGELOG.md',
  ]
  expect(others.filter(publishes)).toEqual([])
})

test("a publish takes Alpine's fixed packages, not the layer cache's", async () => {
  const runtime = (await read('apps/api/Dockerfile')).split(/^FROM .* AS runtime$/m)[1] ?? ''
  expect(runtime).toMatch(/^RUN apk upgrade --no-cache$/m)
  expect(await read('.github/workflows/publish-image.yml')).toMatch(
    /^ +no-cache-filters: runtime$/m,
  )
})
