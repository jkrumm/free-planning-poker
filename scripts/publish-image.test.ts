import { expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const read = (path: string) => Bun.file(new URL(`../${path}`, import.meta.url)).text()

type Workflow = {
  on: { push: { paths?: string[] } }
  jobs: { publish: { steps: { id?: string; run?: string }[] } }
}
const publishWorkflow = await read('.github/workflows/publish-image.yml')
const workflow = Bun.YAML.parse(publishWorkflow) as Workflow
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

test('a documentation or test commit publishes nothing', () => {
  const others = [
    'AGENTS.md',
    'docs/development.md',
    'apps/api/AGENTS.md',
    'packages/table/AGENTS.md',
    'packages/room-core/src/kernel.test.ts',
    'apps/room/test/harness.tsx',
    'apps/site/src/pages/index.astro',
    'e2e/suite/round.e2e.ts',
    'CHANGELOG.md',
  ]
  expect(others.filter(publishes)).toEqual([])
})

test("a publish takes Alpine's fixed packages, because no layer cache is restored", async () => {
  const runtime = (await read('apps/api/Dockerfile')).split(/^FROM .* AS runtime$/m)[1] ?? ''
  expect(runtime).toMatch(/^RUN apk upgrade --no-cache$/m)
  expect(publishWorkflow).not.toMatch(/^ +cache-from:/m)
})

test('latest moves on master and on a release, never on a dispatch from a branch', () => {
  const script = workflow.jobs.publish.steps.find((step) => step.id === 'tags')?.run ?? ''
  const dir = mkdtempSync(join(tmpdir(), 'publish-tags-'))
  const tags = (ref: string, version = '') => {
    const output = join(dir, `${ref.replaceAll('/', '-')}${version}`)
    // git is a stub: a step host runs the tests on a tree without its history.
    spawnSync('bash', ['-c', `git() { echo 0a1b2c3; }\n${script}`], {
      env: { ...process.env, GITHUB_REF: ref, VERSION: version, GITHUB_OUTPUT: output },
    })
    const line = /^tags=(.*)$/m.exec(readFileSync(output, 'utf8'))?.[1] ?? ''
    return line.split(',').map((tag) => tag.replace(/^.*:/, '').replace(/^sha-.*/, 'sha'))
  }
  expect(tags('refs/heads/master')).toEqual(['sha', 'latest'])
  expect(tags('refs/heads/topic')).toEqual(['sha'])
  expect(tags('refs/heads/topic', '9.1.0')).toEqual(['sha', 'latest', '9.1.0', '9.1'])
  rmSync(dir, { recursive: true })
})
