import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import type { Tab } from '../../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { found, table, cardOf, inSettings, phoneBeside } = await import('../../../test/helpers.ts')
const { joinGuest } = await import('../../../test/harness.tsx')

beforeAll(registerDom)
afterAll(unregisterDom)

describe('the round bar and the keys (docs/v9/UX.md, Flows, A round; Accessibility)', () => {
  test('after 20 s the Votes card offers a poke for everyone still thinking, and the bar repeats none of them; a poke reaches that seat as a notice, one per 2 s', async () => {
    const { world, seats, close } = await table(['Ann', 'Ben', 'Cleo'], 1)
    const [ann, ben, cleo] = seats as [Tab, Tab, Tab]
    await ann.click(cardOf(ann, '5'))
    expect(ann.maybeById('missing')).toBeNull()
    expect(ann.byId('vote-meter').textContent).toContain('1 of 3 voted')
    await world.advance(20_000)
    const missing = (seat: Tab) =>
      seat.allById('missing-seat').map((item) => item.textContent?.trim())
    expect(missing(ann)).toEqual(['Ben', 'Cleo'])
    expect(missing(ben)).toEqual(['Ben', 'Cleo'])
    // One's own name is there and is no button.
    expect(ben.allById('poke').map((button) => button.textContent?.trim())).toEqual(['Cleo'])
    expect(ann.byId('table-result').contains(ann.byId('missing'))).toBe(true)
    expect(ann.byId('round').textContent).not.toContain('Ben')
    expect(ann.byId('round').textContent).not.toContain('Not voted yet')

    const pokes = () => ann.allById('poke') as HTMLButtonElement[]
    const resting = () => pokes().map((button) => button.getAttribute('aria-disabled') === 'true')
    await ann.click(pokes()[0]!)
    expect(ben.byId('room-notice').textContent).toBe('Ann is waiting for your card')
    expect(cleo.maybeById('room-notice')).toBeNull()
    // The poke lands on the poked person's table alone.
    expect(ben.byId('table').textContent).toContain('👉')
    expect(ann.byId('table').textContent).not.toContain('👉')
    expect(cleo.byId('table').textContent).not.toContain('👉')
    expect(resting()).toEqual([true, true])
    await world.advance(2_000)
    expect(resting()).toEqual([false, false])
    await world.advance(6_000)
    expect(ben.maybeById('room-notice')).toBeNull()
    await close()
  })

  test('the People sheet of a phone lists the missing by name, the own one without a button, and its pokes rest 2 s too', async () => {
    const { world, phone, ben, close } = await phoneBeside(71)
    const cleo = joinGuest(world, { name: 'Cleo', ip: '198.51.100.73' })
    await world.advance(200)
    const round = cleo.client.state.getSnapshot().view!.activity.current
    void cleo.client.send({ type: 'poker.vote', payload: { round, card: '5' } })
    await world.advance(20_000)
    await phone.click(phone.byId('phone-people'))
    const listed = (id: string) =>
      [...found('panel-sheet')!.querySelectorAll(`[data-testid="${id}"]`)] as HTMLElement[]
    expect(listed('missing-seat').map((item) => item.textContent?.trim())).toEqual(['Ann', 'Ben'])
    const [poke, ...others] = listed('poke')
    expect(others).toEqual([])
    await phone.click(poke!)
    expect(ben.byId('room-notice').textContent).toBe('Ann is waiting for your card')
    expect(poke!.getAttribute('aria-disabled')).toBe('true')
    await world.advance(2_000)
    expect(poke!.getAttribute('aria-disabled')).not.toBe('true')
    cleo.drop()
    await close()
  })

  test("a reaction thrown from the table lands on every seat's table, and none is offered once the room turns them off", async () => {
    const { world, seats, close } = await table(['Ann', 'Ben'], 2)
    const [ann, ben] = seats as [Tab, Tab]
    // The reactions stand with the hand, under the felt on the stage.
    const thrower = (seat: Tab) =>
      [...seat.byId('stage').querySelectorAll('button')].find(
        (button) => button.getAttribute('aria-label') === 'Throw 🎉',
      )
    const party = (seat: Tab) => (seat.byId('table').textContent ?? '').split('🎉').length - 1
    const before = party(ben)
    await ann.click(thrower(ann)!)
    expect(party(ben)).toBe(before + 1)
    expect(party(ann)).toBe(before + 1)

    await inSettings(world, ann, () => ann.click(found('setting-reactions')!))
    expect(thrower(ann)).toBeUndefined()
    expect(thrower(ben)).toBeUndefined()
    await close()
  })
})
