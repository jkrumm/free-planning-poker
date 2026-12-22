import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import { act as flush } from 'react'
import type { Tab } from '../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { found, table, cardOf } = await import('../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

/** Presses a control as a keyboard does: it has the focus when it is pressed. */
async function activate(seat: Tab, control: HTMLElement) {
  await flush(async () => control.focus())
  await seat.click(control)
}

const focused = () => document.activeElement as HTMLElement

describe('focus follows the round (docs/v9/UX.md, Accessibility)', () => {
  test('after reveal, decision and next topic the successor has the focus', async () => {
    const { world, seats, close } = await table(['Ann', 'Ben'], 42)
    const [ann, ben] = seats as [Tab, Tab]
    await ben.click(cardOf(ben, '8'))
    await ann.click(cardOf(ann, '5'))

    await activate(ann, ann.byId('centre-reveal'))
    await world.advance(500)
    expect(focused().closest('[data-testid="decide"]')).not.toBeNull()

    await activate(ann, found('decide')!.querySelector('button')!)
    await world.advance(500)
    expect(focused().dataset['testid']).toBe('next-topic')

    // A held Enter repeats on the successor and does not press it.
    const held = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, cancelable: true })
    focused().dispatchEvent(held)
    expect(held.defaultPrevented).toBe(true)

    await activate(ann, focused())
    await world.advance(500)
    expect(focused().dataset['testid']).toBe('card')
    await close()
  })
})
