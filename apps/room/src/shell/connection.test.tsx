import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, joinGuest, openSeat } = await import('../../test/harness.tsx')

beforeAll(registerDom)
afterAll(unregisterDom)

const IP = '192.0.2.1'

/** Ann with an app, Ben as a client alone, his card on the table: two at a table of which the tests cut Ann's line. */
async function atTheTable(options: { readonly width?: number } = {}) {
  const world = createWorld()
  const ann = await openSeat(world, {
    path: `/room/${ADDRESS}`,
    ip: IP,
    profile: 'Ann',
    ...options,
  })
  const ben = joinGuest(world, { name: 'Ben', ip: '192.0.2.2' })
  await world.advance(500)
  const round = ben.client.state.getSnapshot().view!.activity.current
  void ben.client.send({ type: 'poker.vote', payload: { round, card: '8' } })
  await world.advance(500)
  return {
    world,
    ann,
    ben,
    round,
    /** Long enough for the room to say that the connection is lost. */
    lose: async () => {
      await world.cut(IP)
      await world.advance(3_500)
      expect(ann.byId('status').dataset['status']).toBe('reconnecting')
    },
    /** The line is back: the longest wait before the next try is over. */
    recover: async () => {
      world.restore()
      await world.advance(16_000)
      expect(ann.byId('status').dataset['status']).toBe('live')
    },
    card: (label: string) => ann.allById('card').find((card) => card.dataset['card'] === label)!,
    end: async () => {
      ben.drop()
      await ann.unmount()
    },
  }
}

describe('a vote on a lost line', () => {
  test('is an outline that says so, counted by nobody, and lands once the line is back', async () => {
    const { ann, lose, recover, card, end } = await atTheTable()
    expect(ann.byId('vote-meter').textContent).toContain('1 of 2 voted')
    await lose()
    expect(ann.byId('connection-slot').textContent).toContain('Your seat and your vote are kept.')
    await ann.click(card('5'))
    expect(ann.byId('unsent-card').textContent).toBe('Not sent yet')
    expect(ann.byId('vote-meter').textContent).toContain('1 of 2 voted')
    expect(ann.byId('connection-slot').textContent).toContain(
      'Your vote is sent when the connection is back.',
    )
    // The hand still says which card it is, and the way to take it back is there.
    expect(card('5').getAttribute('aria-pressed')).toBe('true')
    expect(ann.byId('clear-vote')).toBeTruthy()
    await recover()
    expect(ann.maybeById('unsent-card')).toBeNull()
    expect(ann.maybeById('connection-slot')).toBeNull()
    expect(ann.byId('vote-meter').textContent).toContain('2 of 2 voted')
    await end()
  })

  test('is taken back before it was ever sent', async () => {
    const { ann, lose, recover, card, end } = await atTheTable()
    await lose()
    await ann.click(card('5'))
    await ann.click(ann.byId('clear-vote'))
    expect(ann.maybeById('unsent-card')).toBeNull()
    expect(card('5').getAttribute('aria-pressed')).toBe('false')
    await recover()
    expect(ann.byId('vote-meter').textContent).toContain('1 of 2 voted')
    await end()
  })

  test('says so after 2 s where the page has not noticed the loss yet', async () => {
    const { world, ann, card, end } = await atTheTable()
    await world.cut(IP)
    await ann.click(card('5'))
    expect(ann.byId('status').dataset['status']).toBe('live')
    expect(ann.maybeById('unsent-card')).toBeNull()
    await world.advance(1_600)
    expect(ann.byId('status').dataset['status']).toBe('live')
    expect(ann.byId('unsent-card')).toBeTruthy()
    expect(ann.byId('connection-slot').textContent).toBe(
      'Your vote is sent when the connection is back.',
    )
    await end()
  })

  test('that arrives after the reveal says why it does not count, for a while', async () => {
    const { world, ann, ben, round, lose, recover, card, end } = await atTheTable()
    await lose()
    await ann.click(card('5'))
    void ben.client.send({ type: 'poker.reveal', payload: { round } })
    // The refusal comes with the answer to the vote, just after the room is live again.
    world.restore()
    for (let wait = 0; wait < 160 && ann.maybeById('notice') === null; wait += 1)
      await world.advance(100)
    expect(ann.byId('notice').textContent).toBe('The cards were revealed before your vote arrived.')
    expect(ann.byId('status').dataset['status']).toBe('live')
    await world.advance(6_000)
    expect(ann.maybeById('notice')).toBeNull()
    await recover()
    await end()
  })

  test('for a round that was reset meanwhile names no reveal', async () => {
    const { world, ann, ben, round, lose, card, end } = await atTheTable()
    await lose()
    await ann.click(card('5'))
    void ben.client.send({ type: 'poker.reset', payload: { round } })
    world.restore()
    for (let wait = 0; wait < 160 && ann.maybeById('notice') === null; wait += 1)
      await world.advance(100)
    expect(ann.byId('notice').textContent).toBe(
      'That did not go through. Try again, or reload the page.',
    )
    expect(ann.maybeById('unsent-card')).toBeNull()
    await end()
  })
})

for (const width of [1280, 390])
  describe(`the notices over the felt at ${width} px`, () => {
    /** The refusal and the connection's banner, from the top of their slot down. */
    const slot = (ann: Awaited<ReturnType<typeof atTheTable>>['ann']) => {
      const notices = ann.byId('notices')
      return [...notices.querySelectorAll<HTMLElement>('[data-testid]')]
        .map((one) => one.dataset['testid'])
        .filter((id) => id === 'notice' || id === 'connection-slot')
    }

    test('no refusal survives live, and the newest of the two is on top', async () => {
      const { ann, lose, recover, end } = await atTheTable({ width })
      await lose()
      await ann.click(ann.byId('hand-role'))
      expect(ann.byId('notice').textContent).toContain('You are offline.')
      expect(slot(ann)).toEqual(['notice', 'connection-slot'])
      await recover()
      expect(ann.maybeById('notice')).toBeNull()
      expect(ann.maybeById('connection-slot')).toBeNull()
      await end()
    })

    test('a refusal from before the banner lies under it', async () => {
      const { world, ann, end } = await atTheTable({ width })
      await world.cut(IP)
      await ann.click(ann.byId('hand-role'))
      expect(slot(ann)).toEqual(['notice'])
      await world.advance(3_000)
      expect(ann.byId('status').dataset['status']).toBe('reconnecting')
      expect(slot(ann)).toEqual(['connection-slot', 'notice'])
      world.restore()
      await world.advance(16_000)
      expect(ann.maybeById('notice')).toBeNull()
      await end()
    })

    test('a refusal in a blip goes with the welcome that ends it, though the room read as live throughout', async () => {
      const { world, ann, end } = await atTheTable({ width })
      await world.cut(IP)
      await ann.click(ann.byId('hand-role'))
      expect(ann.byId('notice')).toBeTruthy()
      world.restore()
      await world.advance(2_000)
      expect(ann.byId('status').dataset['status']).toBe('live')
      expect(ann.maybeById('notice')).toBeNull()
      await end()
    })
  })

test('a room that does not connect says why after 10 s and offers two ways on', async () => {
  const world = createWorld()
  world.line.down = true
  let reloads = 0
  const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: IP, profile: 'Ann' })
  Object.assign(ann.env, { reload: () => void (reloads += 1) })
  await world.advance(9_000)
  expect(ann.byId('status-screen').textContent).toContain('The table appears in a moment.')
  expect(ann.maybeById('reload')).toBeNull()
  await world.advance(1_000)
  expect(ann.byId('status-screen').textContent).toContain(
    'This is taking longer than usual. Some company networks block live connections.',
  )
  await ann.click(ann.byId('reload'))
  expect(reloads).toBe(1)
  await ann.click(ann.byId('to-rooms'))
  expect(ann.address()).toBe('/room')
  await ann.unmount()
})
