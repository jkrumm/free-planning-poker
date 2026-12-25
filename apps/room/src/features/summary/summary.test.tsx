import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'bun:test'
import { act as flush } from 'react'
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

  test('a loaded summary stays when a later read fails, and a Refresh that fails says so above it', async () => {
    const world = createWorld()
    let down = false
    const ann = await openSeat(world, {
      panel: 'topics',
      path,
      ip: '192.0.2.84',
      profile: 'Ann',
      fetch: async (url) => (down ? { status: 500, json: async () => ({}) } : route()(url)),
    })
    down = true
    await ann.type(ann.byId('topic-paste'), 'Second')
    await ann.submit(ann.byId('topic-paste'))
    await world.advance(6_000)
    expect(ann.allById('summary-topic')).toHaveLength(3)
    expect(ann.maybeById('summary-failed')).toBeNull()
    await ann.click(ann.byId('summary-refresh'))
    expect(ann.allById('summary-topic')).toHaveLength(3)
    expect(ann.byId('summary-failed')).toBeDefined()
    down = false
    await ann.click(ann.byId('summary-refresh'))
    expect(ann.maybeById('summary-failed')).toBeNull()
    await ann.unmount()
  })

  test('only the newest read is applied, whichever answers last', async () => {
    const world = createWorld()
    const waiting: PromiseWithResolvers<number>[] = []
    let holding = false
    const ann = await openSeat(world, {
      panel: 'topics',
      path,
      ip: '192.0.2.85',
      profile: 'Ann',
      fetch: async () => {
        let count = 3
        if (holding) {
          const answer = Promise.withResolvers<number>()
          waiting.push(answer)
          count = await answer.promise
        }
        const body = { ...BODY, topics: BODY.topics.slice(0, count) }
        return { status: 200, json: async () => body }
      },
    })
    holding = true
    await ann.click(ann.byId('summary-refresh'))
    await ann.click(ann.byId('summary-refresh'))
    await flush(async () => waiting[1]!.resolve(2))
    await flush(async () => waiting[0]!.resolve(1))
    await world.advance(100)
    expect(ann.allById('summary-topic')).toHaveLength(2)
    await ann.unmount()
  })

  /** A seat whose reads wait to be answered once `holding` is set, with the number of topics to list or a failure. */
  const held = async (ip: string, holding: boolean) => {
    const world = createWorld()
    const waiting: PromiseWithResolvers<number | null>[] = []
    const hold = { on: holding }
    const ann = await openSeat(world, {
      panel: 'topics',
      path,
      ip,
      profile: 'Ann',
      fetch: async () => {
        let count: number | null = 3
        if (hold.on) {
          const answer = Promise.withResolvers<number | null>()
          waiting.push(answer)
          count = await answer.promise
        }
        if (count === null) return { status: 500, json: async () => ({}) }
        const body = { ...BODY, topics: BODY.topics.slice(0, count) }
        return { status: 200, json: async () => body }
      },
    })
    const answer = (read: number, count: number | null) =>
      flush(async () => waiting[read]!.resolve(count))
    return { world, ann, hold, waiting, answer }
  }

  test('a slow answer is shown when it arrives, with the later reads still pending', async () => {
    const { world, ann, waiting, answer } = await held('192.0.2.87', true)
    await world.advance(2_000)
    expect(waiting).toHaveLength(2)
    await answer(0, 2)
    await world.advance(100)
    expect(ann.allById('summary-topic')).toHaveLength(2)
    await ann.unmount()
  })

  test('a Refresh whose last read fails still says so when an older answer arrives after it', async () => {
    const { world, ann, hold, answer } = await held('192.0.2.88', false)
    hold.on = true
    await ann.click(ann.byId('summary-refresh'))
    await ann.click(ann.byId('summary-refresh'))
    await answer(1, null)
    await answer(0, 2)
    await world.advance(100)
    expect(ann.allById('summary-topic')).toHaveLength(2)
    expect(ann.maybeById('summary-failed')).not.toBeNull()
    await ann.unmount()
  })

  test('a Refresh that fails before any summary still says so when the older read answers', async () => {
    const { world, ann, answer } = await held('192.0.2.89', true)
    await ann.click(ann.byId('summary-refresh'))
    await answer(1, null)
    await answer(0, 2)
    await world.advance(100)
    expect(ann.allById('summary-topic')).toHaveLength(2)
    expect(ann.maybeById('summary-failed')).not.toBeNull()
    await ann.unmount()
  })

  test('with a summary shown, a change of the room reads a moment later, a new title included', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      panel: 'topics',
      path,
      ip: '192.0.2.86',
      profile: 'Ann',
      fetch: route(),
    })
    await ann.type(ann.byId('topic-paste'), 'Second')
    await ann.submit(ann.byId('topic-paste'))
    expect(ann.summaryReads).toHaveLength(1)
    await world.advance(6_000)
    expect(ann.summaryReads).toHaveLength(3)
    await ann.click(ann.allById('topic-edit').at(-1)!)
    await ann.type(ann.byId('topic-title'), 'Renamed')
    await ann.submit(ann.byId('topic-title'))
    await world.advance(6_000)
    expect(ann.summaryReads).toHaveLength(5)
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

  /** Two seats, Ann with the Topics panel open; `round` plays one topic to its end and takes the next. */
  const pair = async (block: number) => {
    const world = createWorld()
    const open = (profile: string, host: number, panel?: string) =>
      openSeat(world, {
        path,
        ip: `198.51.${block}.${host}`,
        profile,
        fetch: route(),
        ...(panel === undefined ? {} : { panel }),
      })
    const ann = await open('Ann', 1, 'topics')
    const ben = await open('Ben', 2)
    const round = async () => {
      for (const seat of [ann, ben])
        await seat.click(seat.allById('card').find((card) => card.dataset['card'] === '5')!)
      await ann.click(ann.byId('centre-reveal'))
      expect(ann.maybeById('room-notice')).toBeNull()
      await ann.click(ann.byId('next-topic'))
    }
    const close = async () => {
      await ann.unmount()
      await ben.unmount()
    }
    return { ann, ben, round, close }
  }

  test('a room that never had a queue hears nothing at Next topic', async () => {
    const { ann, ben, round, close } = await pair(101)
    await round()
    expect(ann.maybeById('room-notice')).toBeNull()
    expect(ben.maybeById('room-notice')).toBeNull()
    await close()
  })

  test('once the last queued topic is estimated the room says so, and its button opens the summary', async () => {
    const { ann, ben, round, close } = await pair(102)
    await ann.type(ann.byId('topic-paste'), 'Second')
    await ann.submit(ann.byId('topic-paste'))
    expect(ann.maybeById('room-notice')).toBeNull()
    await round()
    // The last one is taken, not estimated.
    expect(ann.byId('round-topic').textContent).toContain('Second')
    expect(ann.maybeById('room-notice')).toBeNull()
    await round()
    expect(ben.byId('room-notice').textContent).toContain('All topics estimated')
    await ben.click(ben.byId('notice-action'))
    expect(railPanel(ben).dataset['panel']).toBe('topics')
    expect(ben.byId('summary')).toBeDefined()
    expect(ben.maybeById('room-notice')).toBeNull()
    await close()
  })
})
