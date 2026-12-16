#!/usr/bin/env bun
/**
 * A push to master: does it need the whole gate, or does a green run already stand for this tree? The job `proven` of
 * `.github/workflows/ci.yml` runs this; the matrix runs when it names no run.
 *
 * A merged pull request's head was proven by its own run, and `factory land` merges only a head that contains master.
 * So when the pushed commit has exactly the tree of that head, the head's green `pull_request` run is the gate for it,
 * and the run stays a `success` of `ci.yml` for the required check `ci`, the merge guard and every other reader, with
 * one job of a few seconds instead of the whole matrix. It stands only when
 *   - master's last judged run of this workflow (this run excluded; a cancelled or skipped run is passed over) is a
 *     success: on a red master the full gate runs, so the fix is proven on master and every red check gets its green,
 *   - the commit has exactly one merged pull request whose merge commit is this commit (no such pull request: a direct push),
 *   - the commit's tree equals the tree of that pull request's head (never "close enough"),
 *   - the head contains the master tip the push moved from (the head was proven on top of what master was), and
 *   - the head has a completed `success` `pull_request` run of this workflow.
 * The tip the push moved from is the push event's `before`. A rebase merge rewrites every commit of the pull request, so
 * the first parent of the merged tip is a rewritten commit the head never contains, so it is no base. Without a
 * `before` (or an all-zero one) the full gate runs.
 * Any doubt, a lookup that failed included, runs the full gate. The script never fails the run: it prints the run it
 * stands on to `$GITHUB_OUTPUT` as `run=<id>` (empty: run the matrix) and the reason to the job summary.
 *
 * `bun scripts/ci-proven.ts` reads GITHUB_SHA, GITHUB_REPOSITORY, GITHUB_REF_NAME, GITHUB_RUN_ID, GITHUB_EVENT_PATH and
 * gh's token.
 */
import { spawnSync } from 'node:child_process'
import { appendFileSync, readFileSync } from 'node:fs'

const WORKFLOW = 'ci.yml'
const NO_COMMIT = /^0+$/

/** A run as `gh run list --json` lists it. */
export interface Run {
  id: number
  event?: string
  status?: string
  conclusion?: string
  url?: string
}

export interface PullRef {
  number: number
  headSha: string
  /** the pull request's merge commit, null while open */
  mergeSha: string | null
  merged: boolean
}

export interface ProvenPorts {
  /** the ref's runs of this workflow, newest first, the current run excluded; null when they cannot be read */
  branchRuns(): Run[] | null
  /** the pull requests GitHub associates with a commit; null when they cannot be read */
  pullsOf(sha: string): PullRef[] | null
  /** the tree of a commit; null when it cannot be read */
  treeOf(sha: string): string | null
  /** whether `head` has `ancestor` in its history; null when it cannot be read */
  contains(head: string, ancestor: string): boolean | null
  /** the workflow's runs on a commit, newest first; null when they cannot be read */
  runsOn(sha: string): Run[] | null
}

export type Verdict =
  | { stands: true; run: Run; head: string; pull: number }
  | { stands: false; reason: string }

const full = (reason: string): Verdict => ({ stands: false, reason })

/** The newest finished run: a cancelled one was superseded and a skipped one judged nothing, a running one says nothing yet. */
const lastJudgedRun = (runs: readonly Run[]): Run | undefined =>
  runs.find(
    (run) =>
      run.status === 'completed' && run.conclusion !== 'cancelled' && run.conclusion !== 'skipped',
  )

/**
 * Whether a green run of the head's pull request stands for the pushed commit `sha`. `base` is the master tip the push
 * moved from, `undefined` when unknown (the full gate then). The first doubt wins: the full gate.
 */
export function judge({
  ports,
  sha,
  base,
}: {
  ports: ProvenPorts
  sha: string
  base?: string | undefined
}): Verdict {
  const master = ports.branchRuns()
  if (master === null) return full("the branch's runs cannot be read")
  const last = lastJudgedRun(master)
  if (last && last.conclusion !== 'success')
    return full(
      `the branch's last judged run is ${last.conclusion ?? 'not green'} (${last.url ?? 'no url'}): the fix runs the full gate`,
    )

  const pulls = ports.pullsOf(sha)
  if (pulls === null) return full('the pull requests of the commit cannot be read')
  const merged = pulls.filter((pull) => pull.merged && pull.mergeSha === sha)
  if (merged.length === 0)
    return full('no merged pull request has this commit as its merge commit (a direct push)')
  if (merged.length > 1) return full(`${merged.length} pull requests claim this commit`)
  const pull = merged[0] as PullRef

  const tree = ports.treeOf(sha)
  if (tree === null) return full('the commit cannot be read')
  const headTree = ports.treeOf(pull.headSha)
  if (headTree === null) return full(`the head ${pull.headSha} of #${pull.number} cannot be read`)
  if (tree !== headTree)
    return full(`the tree of the commit is not the tree of the head of #${pull.number}`)

  const from = base && !NO_COMMIT.test(base) ? base : undefined
  const contained = from === undefined ? null : ports.contains(pull.headSha, from)
  if (contained === null)
    return full("the head's history cannot be compared with the base of the push")
  if (!contained)
    return full(`the head of #${pull.number} does not contain the master tip the push moved from`)

  const runs = ports.runsOn(pull.headSha)
  if (runs === null) return full("the head's runs cannot be read")
  const green = runs.find(
    (run) =>
      run.event === 'pull_request' && run.status === 'completed' && run.conclusion === 'success',
  )
  if (!green) return full(`the head of #${pull.number} has no green pull_request run`)
  return { stands: true, run: green, head: pull.headSha, pull: pull.number }
}

/** The text of the job summary and the `run` output for a verdict. */
export function report(verdict: Verdict): { output: string; summary: string } {
  if (!verdict.stands) return { output: 'run=\n', summary: `Full gate: ${verdict.reason}.\n` }
  const url = verdict.run.url ?? `run ${verdict.run.id}`
  return {
    output: `run=${verdict.run.id}\n`,
    summary: `Stands on the green run of #${verdict.pull}'s head \`${verdict.head}\`: the trees are identical. ${url}\n`,
  }
}

function gh(args: string[]): unknown {
  const out = spawnSync('gh', args, { encoding: 'utf8' })
  if (out.status !== 0) return null
  try {
    return JSON.parse(out.stdout)
  } catch {
    return null
  }
}

const RUN_FIELDS = 'databaseId,status,conclusion,url,event'

interface ListedRun {
  databaseId: number
  status: string
  conclusion: string
  url: string
  event: string
}

const asRuns = (listed: unknown): Run[] | null =>
  Array.isArray(listed)
    ? (listed as ListedRun[]).map(({ databaseId, ...rest }) => ({ id: databaseId, ...rest }))
    : null

export function ghPorts({
  repo,
  ref,
  runId,
}: {
  repo: string
  ref: string
  runId: number
}): ProvenPorts {
  return {
    branchRuns: () => {
      const runs = asRuns(
        gh([
          'run',
          'list',
          '--repo',
          repo,
          '--workflow',
          WORKFLOW,
          '--branch',
          ref,
          '--event',
          'push',
          '--limit',
          '30',
          '--json',
          RUN_FIELDS,
        ]),
      )
      return runs?.filter((run) => run.id !== runId) ?? null
    },
    pullsOf: (sha) => {
      const pulls = gh(['api', `repos/${repo}/commits/${sha}/pulls`])
      if (!Array.isArray(pulls)) return null
      return pulls.map(
        (pull: {
          number: number
          head: { sha: string }
          merge_commit_sha: string | null
          merged_at: string | null
        }) => ({
          number: pull.number,
          headSha: pull.head.sha,
          mergeSha: pull.merge_commit_sha,
          merged: pull.merged_at !== null,
        }),
      )
    },
    treeOf: (sha) => {
      const found = gh(['api', `repos/${repo}/commits/${sha}`]) as {
        commit?: { tree?: { sha?: string } }
      } | null
      return found?.commit?.tree?.sha ?? null
    },
    contains: (head, ancestor) => {
      const found = gh(['api', `repos/${repo}/compare/${ancestor}...${head}`]) as {
        status?: string
      } | null
      return found?.status ? found.status === 'ahead' || found.status === 'identical' : null
    },
    runsOn: (sha) =>
      asRuns(
        gh([
          'run',
          'list',
          '--repo',
          repo,
          '--workflow',
          WORKFLOW,
          '--commit',
          sha,
          '--limit',
          '30',
          '--json',
          RUN_FIELDS,
        ]),
      ),
  }
}

/** The master tip the push moved from, from the event payload; undefined when it is not there. */
function pushedFrom(eventPath: string | undefined): string | undefined {
  if (!eventPath) return undefined
  try {
    const { before } = JSON.parse(readFileSync(eventPath, 'utf8')) as { before?: unknown }
    return typeof before === 'string' ? before : undefined
  } catch {
    return undefined
  }
}

if (import.meta.main) {
  const {
    GITHUB_SHA: sha,
    GITHUB_REPOSITORY: repo,
    GITHUB_REF_NAME: ref,
    GITHUB_RUN_ID: runId,
  } = process.env
  const verdict: Verdict =
    sha && repo && ref && runId
      ? judge({
          ports: ghPorts({ repo, ref, runId: Number(runId) }),
          sha,
          base: pushedFrom(process.env.GITHUB_EVENT_PATH),
        })
      : full('the run environment is incomplete')
  const { output, summary } = report(verdict)
  process.stdout.write(summary)
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, output)
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary)
}
