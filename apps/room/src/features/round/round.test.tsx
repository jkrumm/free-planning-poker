import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '../../../test/dom.ts'
import type { Tab } from '../../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { found, table, cardOf, pressed, stateOf } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

describe('the round bar and the keys (docs/v9/UX.md, Flows, A round; Accessibility)', () => {
  test('a reveal with a seat still thinking asks first, again after a refusal; with every card in it reveals at once', async () => {
    const { seats, close } = await table(['Ann', 'Ben'], 2)
    const [ann, ben] = seats as [Tab, Tab]
    expect((ann.byId('reveal') as HTMLButtonElement).disabled).toBe(true)
    await ann.click(cardOf(ann, '5'))

    await ann.click(ann.byId('reveal'))
    expect(found('confirm-reveal')?.textContent).toContain('1 still thinking. Reveal anyway?')
    await ann.click(found('reveal-cancel')!)
    expect(stateOf(ann)).toBe('voting')

    // The table's centre offers the next step too, through the same confirmation, and Reset starts the round again.
    await ann.click(ann.byId('centre-reveal'))
    expect(found('confirm-reveal')?.textContent).toContain('1 still thinking. Reveal anyway?')
    await ann.click(found('reveal-cancel')!)
    await ann.click(ann.byId('centre-reset'))
    expect(pressed(ann)).toEqual([])
    expect((ann.byId('centre-reveal') as HTMLButtonElement).disabled).toBe(true)
    await ann.click(cardOf(ann, '5'))
    await ann.click(ann.byId('reveal'))
    expect(stateOf(ann)).toBe('voting')
    await ann.click(found('reveal-confirm')!)
    expect(stateOf(ann)).toBe('revealed')
    expect(ben.byId('announcer').textContent?.trim()).toBe('Cards revealed. Everyone played 5.')

    // A unanimous reveal decided the topic, so there is nothing to vote on again.
    expect(ann.maybeById('revote')).toBeNull()
    expect(ann.maybeById('centre-revote')).toBeNull()
    expect(ann.maybeById('centre-reset')).toBeNull()
    await ann.click(ann.byId('centre-next'))
    await ann.click(cardOf(ann, '3'))
    expect(ben.byId('announcer').textContent?.trim()).toBe('1 of 2 voted')
    await ben.click(cardOf(ben, '8'))
    await ben.click(ben.byId('reveal'))
    expect(found('confirm-reveal')).toBeNull()
    expect(stateOf(ben)).toBe('revealed')
    expect(ann.byId('announcer').textContent?.trim()).toBe('Cards revealed. Spread from 3 to 8.')
    await ann.click(ann.byId('next-topic'))
    await ann.click(cardOf(ann, '5'))
    await ben.click(cardOf(ben, '?'))
    await ben.click(ben.byId('reveal'))
    expect(ann.byId('announcer').textContent?.trim()).toBe('Cards revealed. Every estimate is 5.')
    await close()
  })
})
