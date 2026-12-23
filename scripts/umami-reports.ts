/**
 * Umami's funnels, goals and board as code: creates them by name through Umami's API, or updates the one of that name.
 * This file is the source of truth, so a change made to them in Umami's interface is overwritten by the next run.
 * Nothing is deleted. `make umami-reports` runs it; without `UMAMI_API_KEY` it only prints what it would create.
 */

import { originOf } from '../e2e/parity/umami.ts'
import { UMAMI_EVENT } from '../packages/telemetry/src/funnel-registry.ts'

type Filter = { readonly property: string; readonly operator: 'eq'; readonly value: string }
type Step = {
  readonly type: 'path' | 'event'
  readonly value: string
  readonly filters?: readonly Filter[]
}

export type Funnel = {
  readonly name: string
  /** Minutes from one step to the next. */
  readonly window: number
  readonly steps: readonly Step[]
}
export type Goal = { readonly name: string; readonly event: string }
type Panel =
  | { readonly funnel: string }
  | { readonly title: string; readonly metric: 'referrer' | 'country' }
export type Definitions = {
  readonly funnels: readonly Funnel[]
  readonly goals: readonly Goal[]
  readonly boards: readonly {
    readonly name: string
    readonly rows: readonly (readonly Panel[])[]
  }[]
}

const path = (value: string): Step => ({ type: 'path', value })
const event = (value: string, filters?: readonly Filter[]): Step => ({
  type: 'event',
  value,
  ...(filters ? { filters } : {}),
})
const nthRound = (value: 'first' | 'second'): Step =>
  event(UMAMI_EVENT.roundFinished, [{ property: 'nth', operator: 'eq', value }])

export const DEFINITIONS: Definitions = {
  funnels: [
    {
      name: 'Start a table',
      window: 60,
      steps: [
        path('/'),
        event(UMAMI_EVENT.roomCreated),
        event(UMAMI_EVENT.tableFilled),
        event(UMAMI_EVENT.voteCast),
        nthRound('first'),
        nthRound('second'),
      ],
    },
    {
      name: 'Accept an invite',
      window: 60,
      steps: [
        path('/room/:slug'),
        event(UMAMI_EVENT.roomJoined),
        event(UMAMI_EVENT.voteCast),
        event(UMAMI_EVENT.roundFinished),
      ],
    },
    {
      name: 'Read, then try',
      window: 60,
      steps: [
        event(UMAMI_EVENT.articleCta),
        event(UMAMI_EVENT.roomCreated),
        event(UMAMI_EVENT.roundFinished),
      ],
    },
  ],
  goals: [
    { name: 'Rooms created', event: UMAMI_EVENT.roomCreated },
    { name: 'Rounds finished', event: UMAMI_EVENT.roundFinished },
  ],
  boards: [
    {
      name: 'Free Planning Poker',
      rows: [
        [{ funnel: 'Start a table' }],
        [{ funnel: 'Accept an invite' }, { funnel: 'Read, then try' }],
        [
          { title: 'Sources', metric: 'referrer' },
          { title: 'Countries', metric: 'country' },
        ],
      ],
    },
  ],
}

/** What a run without a key prints: one line per funnel, goal and board. */
export function describe(definitions: Definitions): readonly string[] {
  return [
    ...definitions.funnels.map(
      (funnel) =>
        `funnel ${funnel.name} (${funnel.window} min): ${funnel.steps
          .map((step) =>
            [step.value, ...(step.filters ?? []).map((f) => `${f.property}=${f.value}`)].join(' '),
          )
          .join(' > ')}`,
    ),
    ...definitions.goals.map((goal) => `goal ${goal.name}: ${goal.event}`),
    ...definitions.boards.map(
      (board) =>
        `board ${board.name}: ${board.rows
          .flat()
          .map((panel) => ('funnel' in panel ? panel.funnel : panel.title))
          .join(', ')}`,
    ),
  ]
}

export type Target = {
  readonly url: string
  readonly apiKey: string
  readonly websiteId: string
}

type Stored = { readonly id: string; readonly name: string; readonly parameters: unknown }

/** Equal as JSON, whatever order the database returns an object's keys in. */
const canonical = (value: unknown): string =>
  JSON.stringify(value, (_key, inner: unknown) =>
    inner && typeof inner === 'object' && !Array.isArray(inner)
      ? Object.fromEntries(Object.entries(inner).toSorted(([a], [b]) => a.localeCompare(b)))
      : inner,
  )

/** Brings Umami to `definitions`; one line per funnel, goal and board says what happened to it. */
export async function apply(
  target: Target,
  definitions: Definitions = DEFINITIONS,
): Promise<readonly string[]> {
  const api = `${originOf(target.url)}/api`
  const site = `${api}/websites/${target.websiteId}`
  const call = async <T>(url: string, body?: unknown): Promise<T> => {
    const response = await fetch(url, {
      method: body === undefined ? 'GET' : 'POST',
      headers: {
        Authorization: `Bearer ${target.apiKey}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(20_000),
    })
    // The status alone: the address and the headers are the credential's.
    if (!response.ok) throw new Error(`Umami's API answered ${response.status}`)
    return (await response.json()) as T
  }

  const lines: string[] = []
  /** Creates or updates the one entry of `name` in the list at `collection`; returns its id. */
  const upsert = async (
    kind: string,
    list: string,
    item: (id: string) => string,
    name: string,
    parameters: unknown,
    created: Readonly<Record<string, unknown>> = {},
  ): Promise<string> => {
    const { data, count } = await call<{ data: readonly Stored[]; count: number }>(
      `${list}?pageSize=200`,
    )
    if (count > data.length)
      throw new Error(`more than ${data.length} ${kind}s: cannot match by name`)
    const found = data.filter((entry) => entry.name === name)
    if (found.length > 1)
      throw new Error(`${found.length} ${kind}s are named "${name}": delete all but one`)
    const [existing] = found
    if (!existing) {
      const { id } = await call<Stored>(list, { ...created, name, parameters })
      lines.push(`created ${kind} ${name}`)
      return id
    }
    if (canonical(existing.parameters) === canonical(parameters)) {
      lines.push(`unchanged ${kind} ${name}`)
    } else {
      await call(item(existing.id), { name, parameters })
      lines.push(`updated ${kind} ${name}`)
    }
    return existing.id
  }

  const funnelIds = new Map<string, string>()
  for (const { name, window, steps } of definitions.funnels) {
    const list = `${site}/funnels`
    const id = await upsert('funnel', list, (found) => `${list}/${found}`, name, { window, steps })
    funnelIds.set(name, id)
  }
  for (const goal of definitions.goals) {
    const list = `${site}/goals`
    await upsert('goal', list, (found) => `${list}/${found}`, goal.name, {
      type: 'event',
      value: goal.event,
    })
  }
  for (const board of definitions.boards) {
    const list = `${api}/boards`
    const component = (panel: Panel) => {
      if (!('funnel' in panel))
        return {
          type: 'MetricsTable',
          title: panel.title,
          props: { type: panel.metric, limit: '10' },
        }
      const reportId = funnelIds.get(panel.funnel)
      if (!reportId) throw new Error(`the board names no defined funnel: ${panel.funnel}`)
      return { type: 'Funnel', title: panel.funnel, props: { reportId } }
    }
    const rows = board.rows.map((panels, row) => ({
      id: `row-${row + 1}`,
      columns: panels.map((panel, column) => ({
        id: `row-${row + 1}-${column + 1}`,
        component: component(panel),
      })),
    }))
    await upsert(
      'board',
      list,
      (found) => `${list}/${found}`,
      board.name,
      { websiteId: target.websiteId, rows },
      { type: 'website' },
    )
  }
  return lines
}

if (import.meta.main) {
  const apiKey = process.env['UMAMI_API_KEY']
  if (!apiKey) {
    console.log('UMAMI_API_KEY is unset, nothing is sent. A run with it would create or update:')
    for (const line of describe(DEFINITIONS)) console.log(line)
  } else {
    const env = (name: string): string => {
      const value = process.env[name]
      if (!value) throw new Error(`${name} is unset: run make umami-reports`)
      return value
    }
    const target = { url: env('UMAMI_URL'), apiKey, websiteId: env('UMAMI_WEBSITE_ID') }
    for (const line of await apply(target)) console.log(line)
  }
}
