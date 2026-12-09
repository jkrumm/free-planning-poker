import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '../../../test/dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { shown } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

describe('the settings', () => {
  test("a seat sets the room's deck, reveal, timer and reactions, and every seat has them", async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.24',
      profile: 'Ann',
    })
    const ben = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.25',
      profile: 'Ben',
    })
    const hand = (seat: typeof ann) => seat.allById('card').map((card) => card.dataset['card'])
    await ann.click(ann.byId('open-settings'))

    await ann.choose(shown('setting-deck'), 't-shirt')
    expect(hand(ben)).toEqual(['XS', 'S', 'M', 'L', 'XL', 'XXL', '?', '☕'])

    // Picking `custom` changes nothing until its cards are saved.
    await ann.choose(shown('setting-deck'), 'custom')
    // Cards the room did not take stay in the field: here the connection is down while they are saved.
    await world.cut()
    await ann.type(shown('custom-deck'), '1 2 4')
    await ann.submit(shown('custom-deck'))
    expect((shown('custom-deck') as HTMLInputElement).value).toBe('1 2 4')
    world.restore()
    await world.advance(60_000)
    expect(hand(ben)).toContain('XS')
    await ann.type(shown('custom-deck'), '1 one')
    await ann.submit(shown('custom-deck'))
    expect(shown('custom-deck-error').textContent).toContain('one')
    await ann.type(shown('custom-deck'), '4, 1, 2, 8, ?')
    await ann.submit(shown('custom-deck'))
    expect(document.querySelector('[data-testid="custom-deck-error"]')).toBeNull()
    expect(shown('deck-cards').textContent).toBe('1 2 4 8')
    expect(hand(ben)).toEqual(['1', '2', '4', '8', '?', '☕'])

    await ann.click(shown('auto-reveal'))
    await ann.choose(shown('setting-countdown'), '5')
    await ann.choose(shown('setting-timer'), '60')
    await ann.click(shown('setting-reactions'))
    await ben.click(ben.byId('open-settings'))
    const bens = [...document.querySelectorAll<HTMLElement>('[data-testid="settings-room"]')].at(
      -1,
    )!
    const value = (id: string) =>
      bens.querySelector<HTMLSelectElement>(`[data-testid="${id}"]`)!.value
    expect(value('setting-deck')).toBe('custom')
    expect(value('setting-countdown')).toBe('5')
    expect(value('setting-timer')).toBe('60')
    expect(bens.querySelector('[data-testid="auto-reveal"]')?.getAttribute('aria-checked')).toBe(
      'true',
    )
    expect(
      bens.querySelector('[data-testid="setting-reactions"]')?.getAttribute('aria-checked'),
    ).toBe('false')
    await ann.unmount()
    await ben.unmount()
  })

  test('a deck the open round does not take says it applies from the next round', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.29',
      profile: 'Ann',
    })
    const hand = () => ann.allById('card').map((card) => card.dataset['card'])
    await ann.click(ann.byId('open-settings'))
    // No vote yet: the deck applies to the open round at once, and nothing needs saying.
    await ann.choose(shown('setting-deck'), 't-shirt')
    expect(hand()).toContain('XS')
    expect(document.querySelector('[data-testid="deck-later"]')).toBeNull()

    await ann.click(ann.allById('card')[0]!)
    await ann.choose(shown('setting-deck'), 'fibonacci')
    expect(hand()).toContain('XS')
    expect(shown('deck-later').textContent).toBe('Applies from the next round.')
    await ann.unmount()
  })

  test('the settings have no avatar: no picture and no new-avatar button', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.31',
      profile: 'Ann',
    })
    await ann.click(ann.byId('open-settings'))
    expect(shown('profile-name')).toBeTruthy()
    expect(document.querySelector('[data-testid="avatar-picture"]')).toBeNull()
    expect(document.querySelector('[data-testid="avatar-reroll"]')).toBeNull()
    await ann.unmount()
  })

  test('the people list draws names alone: no seat has a picture', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.32',
      profile: 'Ann',
    })
    const ben = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.33',
      profile: 'Ben',
    })
    expect(ann.allById('seat-name').map((name) => name.textContent)).toContain('Ben')
    expect(document.querySelectorAll('[data-testid="seat-avatar"]')).toHaveLength(0)
    await ann.unmount()
    await ben.unmount()
  })
})
