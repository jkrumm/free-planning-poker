import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, joinGuest, openSeat } = await import('../../../test/harness.tsx')
const { found, cardOf, stateOf, inSettings } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

describe('the round bar and the keys (docs/v9/UX.md, Flows, A round; Accessibility)', () => {
  test('the timer counts down, then the countdown to an automatic reveal shows and can be cancelled', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '192.0.2.51',
      profile: 'Ann',
    })
    // Ben never votes, so only the timer's end can start a countdown.
    const ben = joinGuest(world, { name: 'Ben', ip: '192.0.2.52' })
    await inSettings(world, ann, async () => {
      await ann.choose(found('setting-timer')!, '30')
      await ann.click(found('auto-reveal')!)
      await ann.choose(found('setting-countdown')!, '10')
    })
    // The timer runs from the next round on.
    await ann.click(cardOf(ann, '5'))
    await ann.click(ann.byId('centre-reveal'))
    await ann.click(found('reveal-confirm')!)
    await ann.click(ann.byId('next-topic'))
    await ann.click(cardOf(ann, '3'))
    expect(ann.byId('timer').textContent).toContain('left')
    expect(ann.maybeById('countdown')).toBeNull()

    await world.advance(31_000)
    expect(ann.byId('timer').textContent).toBe('Time is up')
    expect(ann.byId('countdown').textContent).toContain('Revealing in')
    expect(ann.byId('elapsed').textContent).toContain('00:30')
    await ann.click(ann.byId('centre-cancel'))
    expect(ann.maybeById('countdown')).toBeNull()
    expect(stateOf(ann)).toBe('voting')
    await ann.unmount()
    ben.drop()
  })
})
