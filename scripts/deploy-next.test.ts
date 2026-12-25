import { expect, test } from 'bun:test'

type Job = {
  needs?: string
  permissions?: Record<string, string>
  steps: { uses?: string; run?: string }[]
}
const workflow = Bun.YAML.parse(
  await Bun.file(new URL('../.github/workflows/deploy-next.yml', import.meta.url)).text(),
) as { permissions?: Record<string, string>; jobs: Record<string, Job> }

const commands = (job: Job) => job.steps.map((step) => step.run ?? '').join('\n')

test('only the rollout may ask for the identity RollHook deploys on', () => {
  expect(workflow.permissions).toEqual({ contents: 'read' })
  const asking = Object.entries(workflow.jobs).filter(([, job]) => job.permissions?.['id-token'])
  expect(asking.map(([name]) => name)).toEqual(['deploy'])
  // What installs the dependencies and runs them holds no such right.
  expect(commands(workflow.jobs.deploy!)).not.toMatch(/bun |make /)
})

test('the smoke plays after the rollout named the commit', () => {
  const { deploy, smoke } = workflow.jobs
  expect(commands(deploy!)).toContain('/api/version')
  expect(smoke!.needs).toBe('deploy')
  expect(commands(smoke!)).toContain('make e2e-beta')
})
