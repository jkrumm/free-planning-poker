import { afterAll, beforeEach, describe as suite, expect, test } from 'bun:test'
import { join } from 'node:path'
import { apply, DEFINITIONS, type Definitions, describe } from './umami-reports.ts'

const SITE = '00000000-0000-4000-8000-000000000000'

type Entry = { id: string; name: string; parameters: unknown; type?: string }

/** Umami 3's definition routes: a paged list and a create per collection, and an update per entry. */
const stored = new Map<string, Entry[]>()
const writes: string[] = []
const server = Bun.serve({
  port: 0,
  fetch: async (request) => {
    if (request.headers.get('authorization') !== 'Bearer test-key')
      return new Response(null, { status: 401 })
    const route = new URL(request.url).pathname
    const match = /^(\/api\/(?:boards|websites\/[^/]+\/(?:funnels|goals)))(?:\/([^/]+))?$/.exec(
      route,
    )
    if (!match) return new Response(null, { status: 404 })
    const [, collection = '', id] = match
    const entries = stored.get(collection) ?? []
    stored.set(collection, entries)
    if (request.method === 'GET') return Response.json({ data: entries, count: entries.length })
    const body = (await request.json()) as Omit<Entry, 'id'>
    writes.push(route)
    if (id === undefined) {
      const entry = { ...body, id: crypto.randomUUID() }
      entries.push(entry)
      return Response.json(entry)
    }
    const entry = entries.find((candidate) => candidate.id === id)
    if (!entry) return new Response(null, { status: 404 })
    return Response.json(Object.assign(entry, body))
  },
})
afterAll(() => server.stop(true))
beforeEach(() => {
  stored.clear()
  writes.length = 0
})

const target = { url: server.url.origin, apiKey: 'test-key', websiteId: SITE }
const all = () => [...stored.values()].flat()

suite('umami reports', () => {
  test('a first run creates everything, and the board shows the funnels it created', async () => {
    const lines = await apply(target)
    expect(lines.filter((line) => line.startsWith('created '))).toHaveLength(6)
    const funnels = stored.get(`/api/websites/${SITE}/funnels`) ?? []
    const [board] = stored.get('/api/boards') ?? []
    expect(board?.type).toBe('website')
    const parameters = board?.parameters as {
      websiteId: string
      rows: { columns: { component: { props: { reportId?: string; type?: string } } }[] }[]
    }
    expect(parameters.websiteId).toBe(SITE)
    const props = parameters.rows.flatMap((row) => row.columns.map((c) => c.component.props))
    expect(props.flatMap((p) => p.reportId ?? [])).toEqual(funnels.map((f) => f.id))
    expect(props.flatMap((p) => p.type ?? [])).toEqual(['referrer', 'country'])
  })

  test('a second run changes nothing, whatever order the keys come back in', async () => {
    await apply(target)
    for (const entry of all())
      entry.parameters = Object.fromEntries(Object.entries(entry.parameters as object).toReversed())
    writes.length = 0
    const lines = await apply(target)
    expect(writes).toEqual([])
    expect(lines.every((line) => line.startsWith('unchanged '))).toBeTrue()
  })

  test('a renamed step updates one report', async () => {
    await apply(target)
    writes.length = 0
    const [first, ...others] = DEFINITIONS.funnels
    if (!first) throw new Error('no funnel')
    const renamed: Definitions = {
      ...DEFINITIONS,
      funnels: [
        { ...first, steps: [{ type: 'path', value: '/start' }, ...first.steps.slice(1)] },
        ...others,
      ],
    }
    const lines = await apply(target, renamed)
    expect(lines.filter((line) => !line.startsWith('unchanged '))).toEqual([
      `updated funnel ${first.name}`,
    ])
    expect(writes).toHaveLength(1)
    expect(all()).toHaveLength(6)
  })

  test('two entries of one name stop the run', async () => {
    await apply(target)
    const goals = stored.get(`/api/websites/${SITE}/goals`) ?? []
    goals.push(...goals.map((goal) => ({ ...goal, id: crypto.randomUUID() })))
    await expect(apply(target)).rejects.toThrow('delete all but one')
  })

  test('without a key the command lists 3 funnels, 2 goals and 1 board and exits 0', async () => {
    const env: Record<string, string | undefined> = { ...process.env }
    delete env['UMAMI_API_KEY']
    const child = Bun.spawn(['bun', join(import.meta.dir, 'umami-reports.ts')], {
      env,
      stdout: 'pipe',
    })
    const output = await new Response(child.stdout).text()
    expect(await child.exited).toBe(0)
    const lines = output.trim().split('\n').slice(1)
    expect(lines).toEqual([...describe(DEFINITIONS)])
    for (const [kind, count] of [
      ['funnel ', 3],
      ['goal ', 2],
      ['board ', 1],
    ] as const)
      expect(lines.filter((line) => line.startsWith(kind))).toHaveLength(count)
  })
})
