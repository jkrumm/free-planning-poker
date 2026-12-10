import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import { oneSessionHistory } from '../../../test/one-session.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { voteAs, reply } = await import('../../../test/helpers.ts')

const seededHistory = (
  await import('../../../test/insights-history.json', { with: { type: 'json' } })
).default

beforeAll(registerDom)
afterAll(unregisterDom)

describe('the Insights panel (docs/v9/UX.md, Insights)', () => {
  const topicsUrl = `http://test.example/api/rooms/${ADDRESS}/topics`
  const history = async (url: string) =>
    url === topicsUrl ? reply(200, seededHistory) : reply(500, {})

  test('reads the room history with the seat secret, and draws every figure and chart of a seeded history', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      panel: 'insights',
      path: `/room/${ADDRESS}`,
      ip: '192.0.2.90',
      profile: 'Ann',
      fetch: history,
    })
    expect(ann.historyReads).toHaveLength(1)
    const [request] = ann.historyReads
    expect(request?.method).toBe('GET')
    expect(request?.headers['authorization']).toMatch(/^Bearer \S+$/)
    expect(ann.byId('insights').dataset['phase']).toBe('ready')
    await ann.click(ann.byId('insights-more'))
    // 16 rounds on three days, half of them with consensus; the spreads of the days are 0.5, 0 and 1 positions.
    expect(ann.byId('insights-rounds').dataset['count']).toBe('16')
    expect(Number(ann.byId('insights-consensus').dataset['share'])).toBeCloseTo(8 / 16, 5)
    expect(ann.byId('insights-spread').dataset['positions']).toBe('0.5')
    expect(Number(ann.byId('insights-reveal').dataset['seconds'])).toBeGreaterThan(0)
    expect(ann.byId('insights-wins').dataset['cards']).toBe('4')
    expect(ann.byId('insights-votes').dataset['votes']).toBe('48')
    expect(ann.byId('insights-spectators').dataset['count']).toBe('11')
    // Every chart has a text alternative: the line, the bars and each sparkline.
    const rounds = ann.byId('insights-rounds')
    expect(rounds.textContent).toContain('16')
    for (const id of [
      'insights-sessions',
      'insights-consensus',
      'insights-spread',
      'insights-reveal',
      'insights-wins',
    ]) {
      const card = ann.byId(id)
      const named = card.querySelectorAll(
        '[role="img"], [aria-label], svg title, [data-slot*="chart"], [data-slot*="spark"]',
      )
      expect(named.length, `a chart in ${id}`).toBeGreaterThan(0)
    }
    await ann.unmount()
  })

  test('opens with four figures, and the cards, the history and who took part stand behind one step', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      panel: 'insights',
      path: `/room/${ADDRESS}`,
      ip: '192.0.2.89',
      profile: 'Ann',
      fetch: history,
    })
    const drawn = (ids: readonly string[]) => ids.filter((id) => ann.maybeById(id) !== null)
    const often = ['insights-consensus', 'insights-spread', 'insights-reveal', 'insights-rounds']
    const rarely = ['insights-wins', 'insights-sessions', 'insights-votes', 'insights-spectators']
    expect(drawn(often)).toEqual(often)
    expect(drawn(rarely)).toEqual([])
    await ann.click(ann.byId('insights-more'))
    expect(drawn(rarely)).toEqual(rarely)
    await ann.unmount()
  })

  test('one session with a spread of one reads one position', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      panel: 'insights',
      path: `/room/${ADDRESS}`,
      ip: '192.0.2.93',
      profile: 'Ann',
      fetch: async (url: string) =>
        url === topicsUrl ? reply(200, oneSessionHistory) : reply(500, {}),
    })
    expect(ann.byId('insights-rounds').dataset['count']).toBe('7')
    expect(ann.byId('insights-spread').dataset['positions']).toBe('1')
    expect(ann.byId('insights-spread').textContent).toMatch(/1\s*position(?!s)/)
    await ann.unmount()
  })

  test('a room with no round shows the first round as the way forward', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      panel: 'insights',
      path: `/room/${ADDRESS}`,
      ip: '192.0.2.91',
      profile: 'Ann',
      fetch: async () => reply(200, { room: { slug: ADDRESS, name: 'Test room' }, topics: [] }),
    })
    expect(ann.byId('insights').dataset['phase']).toBe('empty')
    expect(ann.byId('insights-empty').textContent).toContain('Reveal a round')
    expect(ann.maybeById('insights-rounds')).toBeNull()
    await ann.unmount()
  })

  test('a failed read says what happened and what to do, and Try again reads it once more', async () => {
    let status = 500
    const world = createWorld()
    const ann = await openSeat(world, {
      panel: 'insights',
      path: `/room/${ADDRESS}`,
      ip: '192.0.2.92',
      profile: 'Ann',
      fetch: async () => reply(status, seededHistory),
    })
    expect(ann.byId('insights-error').dataset['reason']).toBe('unavailable')
    expect(ann.byId('insights-error').textContent).toContain('try again')
    status = 403
    await ann.click(ann.byId('insights-retry'))
    expect(ann.byId('insights-error').dataset['reason']).toBe('refused')
    status = 200
    await ann.click(ann.byId('insights-retry'))
    expect(ann.byId('insights').dataset['phase']).toBe('ready')
    expect(ann.maybeById('insights-error')).toBeNull()
    await ann.unmount()
  })

  test('reads again, at later offsets too, after a reveal that decides its topic, and once for both events', async () => {
    const world = createWorld()
    const open = (name: string, host: number) =>
      openSeat(world, {
        panel: 'insights',
        path: `/room/${ADDRESS}`,
        ip: `198.18.90.${host}`,
        profile: name,
        fetch: history,
      })
    const ann = await open('Ann', 1)
    const ben = await open('Ben', 2)
    expect(ann.historyReads).toHaveLength(1)
    await voteAs(ann, '5')
    await voteAs(ben, '5')
    // A unanimous reveal carries `poker.revealed` and `topic.decided` together. The room stores the round behind the
    // event, so the panel reads at 500, 1500 and 5000 ms after it: three reads, not six.
    await ann.click(ann.byId('centre-reveal'))
    expect(ann.byId('final-value-result').dataset['card']).toBe('5')
    await world.advance(10_000)
    expect(ann.historyReads).toHaveLength(4)
    await ann.unmount()
    await ben.unmount()
  })
})
