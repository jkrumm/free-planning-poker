import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { within, railPanel, STRIP } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

/** One topic of the summary route's JSON; `over` changes what a test needs. */
const topicOf = (id: string, over: Record<string, unknown>) => ({
  id,
  position: 0,
  title: id,
  url: null,
  state: 'done',
  final: { label: '5', value: 5, decidedBy: 'settled' },
  open: false,
  leading: { label: '5', value: 5, count: 2 },
  spread: { lowest: 3, highest: 8 },
  rounds: 2,
  durationSeconds: 95,
  ...over,
})

describe('the session summary (docs/v9/UX.md, Flows: Ending a session)', () => {
  const path = `/room/${ADDRESS}`
  const MARKDOWN = '| Topic | Final |\n|-|-|\n| Checkout | 5 |\n'
  const CSV = 'topic_id,topic_title\r\ncheckout,Checkout\r\n'
  const BODY = {
    room: { slug: ADDRESS, name: 'Room' },
    topics: [
      topicOf('Checkout', { url: 'https://example.com/browse/SHOP-1' }),
      topicOf('Search', { final: { label: '3', value: 3, decidedBy: 'agreed' }, spread: null }),
      topicOf('Voucher', {
        final: null,
        open: true,
        leading: { label: '13', value: 13, count: 2 },
      }),
    ],
    totals: { topics: 3, decided: 2, rounds: 6, durationSeconds: 285, points: 8 },
  }
  /** The route as v9-api-read built it: the format is the query parameter. */
  const route =
    (body: unknown = BODY) =>
    async (url: string) => {
      const format = new URL(url).searchParams.get('format')
      const text = format === 'markdown' ? MARKDOWN : format === 'csv' ? CSV : ''
      return { status: 200, json: async () => body, text: async () => text }
    }
  const host = globalThis as { umami?: unknown }
  const sent: [string, Record<string, unknown>][] = []
  /** The summary's own events: the funnel's `room_joined` is not what is under test. */
  const exported = () => sent.filter(([event]) => event === 'summary_exported')
  beforeEach(() => {
    sent.length = 0
    host.umami = {
      track: (event: string, data: Record<string, unknown>) => void sent.push([event, data]),
    }
  })

  test('after two decided topics and one without a final value the panel lists three, the last marked open with its most common card', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      panel: 'topics',
      path,
      ip: '192.0.2.50',
      profile: 'Ann',
      fetch: route(),
    })
    const rows = ann.allById('summary-topic')
    expect(rows.map((row) => row.dataset['open'])).toEqual(['false', 'false', 'true'])
    expect(ann.byId('summary').dataset['phase']).toBe('ready')
    const [first, second, third] = rows
    expect(within(first!, 'summary-value').dataset['card']).toBe('5')
    expect(within(first!, 'summary-title').getAttribute('href')).toBe(
      'https://example.com/browse/SHOP-1',
    )
    expect(within(first!, 'summary-spread').textContent).toBe('Spread 3 to 8')
    expect(within(first!, 'summary-rounds').dataset['count']).toBe('2')
    expect(within(first!, 'summary-duration').textContent).toBe('1 min 35 sec')
    expect(first!.querySelector('[data-testid="summary-open"]')).toBeNull()
    expect(second!.querySelector('[data-testid="summary-spread"]')).toBeNull()
    expect(within(third!, 'summary-open')).toBeDefined()
    expect(within(third!, 'summary-value').dataset['card']).toBe('13')
    expect(within(third!, 'summary-value').textContent).toBe('Most common: 13')
    await ann.unmount()
  })

  test('a room with no topic says so, and a refusal says the summary did not load', async () => {
    const world = createWorld()
    const none = await openSeat(world, {
      panel: 'topics',
      path,
      ip: '192.0.2.51',
      profile: 'Ann',
      fetch: route({ ...BODY, topics: [], totals: { ...BODY.totals, topics: 0 } }),
    })
    expect(none.maybeById('summary-empty')).not.toBeNull()
    expect((none.byId('summary-copy') as HTMLButtonElement).disabled).toBe(true)
    await none.unmount()
    const denied = await openSeat(world, {
      panel: 'topics',
      path,
      ip: '192.0.2.52',
      profile: 'Ben',
      fetch: async () => ({ status: 403, json: async () => ({}) }),
    })
    expect(denied.byId('summary').dataset['phase']).toBe('failed')
    expect(denied.maybeById('summary-failed')).not.toBeNull()
    await denied.unmount()
  })

  test("the Markdown copied is the route's, the CSV downloaded is the route's, and each is one event with the format alone", async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      panel: 'topics',
      path,
      ip: '192.0.2.53',
      profile: 'Ann',
      fetch: route(),
    })
    await ann.click(ann.byId('summary-copy'))
    expect(ann.copied).toEqual([MARKDOWN])
    expect(ann.byId('summary-outcome').dataset['outcome']).toBe('copied')
    expect(exported()).toEqual([['summary_exported', { activity: 'poker', format: 'copy' }]])

    await ann.click(ann.byId('summary-download'))
    const day = new Date(world.clock.now()).toISOString().slice(0, 10)
    expect(ann.downloads).toEqual([
      { name: `${ADDRESS}-${day}.csv`, type: 'text/csv;charset=utf-8', text: CSV },
    ])
    expect(ann.byId('summary-outcome').dataset['outcome']).toBe('downloaded')
    expect(exported()).toEqual([
      ['summary_exported', { activity: 'poker', format: 'copy' }],
      ['summary_exported', { activity: 'poker', format: 'download' }],
    ])
    await ann.unmount()
  })

  test('the seat secret travels in the Authorization header and in no address', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      panel: 'topics',
      path,
      ip: '192.0.2.54',
      profile: 'Ann',
      fetch: route(),
    })
    await ann.click(ann.byId('summary-copy'))
    await ann.click(ann.byId('summary-download'))
    const token = ann.env.store.seat.get(ADDRESS)
    expect(token).not.toBeNull()
    const formats = ann.summaryReads.map((request) =>
      new URL(request.url).searchParams.get('format'),
    )
    expect(formats.filter((format) => format === 'markdown')).toHaveLength(1)
    expect(formats.filter((format) => format === 'csv')).toHaveLength(1)
    expect(formats).toContain('json')
    for (const request of ann.summaryReads) {
      expect(request.method).toBe('GET')
      expect(request.url).not.toContain(token!)
      expect(request.headers).toEqual({ authorization: `Bearer ${token}` })
    }
    await ann.unmount()
  })

  test('a copy or an export the route refuses says so and sends no event', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      panel: 'topics',
      path,
      ip: '192.0.2.55',
      profile: 'Ann',
      fetch: async (url) =>
        new URL(url).searchParams.get('format') === 'json'
          ? { status: 200, json: async () => BODY }
          : { status: 500, json: async () => ({}) },
    })
    await ann.click(ann.byId('summary-copy'))
    expect(ann.byId('summary-outcome').dataset['outcome']).toBe('failed')
    await ann.click(ann.byId('summary-download'))
    expect(ann.byId('summary-outcome').dataset['outcome']).toBe('failed')
    expect(ann.copied).toEqual([])
    expect(ann.downloads).toEqual([])
    expect(exported()).toEqual([])
    await ann.unmount()
  })

  test('a read the route answered before the round was stored is read again a moment later', async () => {
    const world = createWorld()
    let reads = 0
    const ann = await openSeat(world, {
      panel: 'topics',
      path,
      ip: '192.0.2.58',
      profile: 'Ann',
      fetch: async (url) => {
        const json = new URL(url).searchParams.get('format') === 'json'
        if (json) reads += 1
        const body = reads === 1 ? { ...BODY, topics: BODY.topics.slice(0, 2) } : BODY
        return { status: 200, json: async () => body, text: async () => '' }
      },
    })
    expect(ann.allById('summary-topic')).toHaveLength(2)
    await world.advance(2000)
    expect(ann.allById('summary-topic')).toHaveLength(3)
    await ann.unmount()
  })

  test('the summary stands in the Topics panel with its copy and export; it has no panel or menu entry of its own', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path,
      ip: '192.0.2.59',
      profile: 'Ann',
      fetch: route(),
      panel: 'topics',
    })
    const topics = railPanel(ann)
    expect(topics.dataset['panel']).toBe('topics')
    for (const id of ['topic-queue', 'summary', 'summary-copy', 'summary-download'])
      expect(topics.querySelector(`[data-testid="${id}"]`)).not.toBeNull()
    expect(
      [...document.querySelectorAll<HTMLElement>(`${STRIP} button`)].map(
        (item) => item.dataset['panel'],
      ),
    ).not.toContain('summary')
    await ann.unmount()
  })

  test('the summary is offered when the last queued topic is taken, and not before', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      panel: 'topics',
      path,
      ip: '192.0.2.56',
      profile: 'Ann',
      fetch: route(),
    })
    const ben = await openSeat(world, {
      panel: 'topics',
      path,
      ip: '192.0.2.57',
      profile: 'Ben',
      fetch: route(),
    })
    await ann.type(ann.byId('topic-paste'), 'Second')
    await ann.submit(ann.byId('topic-paste'))
    expect(ann.maybeById('room-notice')).toBeNull()
    for (const seat of [ann, ben])
      await seat.click(seat.allById('card').find((card) => card.dataset['card'] === '5')!)
    await ann.click(ann.byId('centre-reveal'))
    expect(ann.maybeById('room-notice')).toBeNull()
    await ann.click(ann.byId('next-topic'))
    expect(ann.byId('room-notice').textContent).toBe(
      'No topic is waiting. The summary is in the Topics panel.',
    )
    await ann.unmount()
    await ben.unmount()
  })
})
