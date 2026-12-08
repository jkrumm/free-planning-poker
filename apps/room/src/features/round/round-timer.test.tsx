import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act as flush } from 'react'
import { registerDom, unregisterDom } from '../../../test/dom.ts'
import type { Tab } from '../../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { found, table, cardOf, stateOf, inSettings } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

describe('the round bar and the keys (docs/v9/UX.md, Flows, A round; Accessibility)', () => {
  test('the timer at zero changes nothing with auto reveal off, and starts the countdown with it on', async () => {
    const { world, seats, close } = await table(['Ann', 'Ben'], 5)
    const [ann, ben] = seats as [Tab, Tab]
    await inSettings(world, ann, () => ann.choose(found('setting-timer')!, '30'))
    // The timer runs from the next round on.
    const nextRound = async () => {
      await ann.click(cardOf(ann, '5'))
      await ann.click(ann.byId('reveal'))
      await ann.click(found('reveal-confirm')!)
      await ann.click(ann.byId('next-topic'))
      await ann.click(cardOf(ann, '3'))
    }
    await nextRound()
    expect(ben.byId('timer').textContent).toContain('left')
    await world.advance(31_000)
    expect(ben.byId('timer').textContent).toBe('Time is up')
    expect(ben.maybeById('countdown')).toBeNull()
    expect(stateOf(ben)).toBe('voting')

    // The wait before an automatic reveal is set once auto reveal is on.
    await inSettings(world, ann, async () => {
      await ann.click(found('auto-reveal')!)
      await ann.choose(found('setting-countdown')!, '10')
    })
    expect(ben.maybeById('countdown')).toBeNull()
    await nextRound()
    await world.advance(31_000)
    expect(ben.byId('countdown').textContent).toContain('Revealing in')
    expect(ben.byId('elapsed').textContent).toContain('00:30')
    await ben.click(ben.byId('cancel-reveal'))
    expect(ann.maybeById('countdown')).toBeNull()
    expect(stateOf(ann)).toBe('voting')
    await close()
  })

  test('the topic is edited in place: Enter saves, Escape gives up', async () => {
    const { world, seats, close } = await table(['Ann', 'Ben'], 4)
    const [ann, ben] = seats as [Tab, Tab]
    expect(ann.byId('round-topic').textContent).toBe('Untitled topic')
    await ann.click(ann.byId('round-topic'))
    await ann.type(ann.byId('round-topic-input'), 'Checkout')
    await ann.submit(ann.byId('round-topic-input'))
    expect(ben.byId('round-topic').textContent).toBe('Checkout')

    await ann.click(ann.byId('round-topic'))
    await ann.type(ann.byId('round-topic-input'), 'Never mind')
    await flush(async () => {
      ann
        .byId('round-topic-input')
        .dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }),
        )
    })
    await world.advance(500)
    expect(ann.maybeById('round-topic-input')).toBeNull()
    expect(ben.byId('round-topic').textContent).toBe('Checkout')

    // A field left untouched does not write its old title over a rename made meanwhile.
    await ann.click(ann.byId('round-topic'))
    await ben.click(ben.byId('topic-edit'))
    await ben.type(ben.byId('topic-title'), 'Payment')
    await ben.submit(ben.byId('topic-rename'))
    expect(ben.byId('round-topic').textContent).toBe('Payment')
    await ann.submit(ann.byId('round-topic-input'))
    expect(ben.byId('round-topic').textContent).toBe('Payment')
    await close()
  })
})
