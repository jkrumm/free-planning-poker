import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import { unfoldSettings } from '../../../test/unfold.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { press, shown } = await import('../../../test/helpers.ts')
const { DEFAULT_PREFS } = await import('@fpp/room-client')
const { THEMED_DECKS } = await import('@fpp/room-core/themed-decks')

beforeAll(registerDom)
afterAll(unregisterDom)

const on = (id: string): boolean => shown(id).getAttribute('aria-checked') === 'true'

/** Every piece of visible text of the page, the sheet included, without what no catalogue holds. */
const words = (): string[] => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const texts = new Set<string>()
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    const text = node.textContent?.trim() ?? ''
    const parent = node.parentElement
    if (text !== '' && parent?.closest('style, script, option') === null && /\p{L}{2}/u.test(text))
      texts.add(text)
  }
  return [...texts].toSorted()
}

describe('the settings', () => {
  test('open with what is needed often, and the rest of each group stands behind one step', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.19',
      profile: 'Ann',
    })
    await ann.click(ann.byId('open-settings'))
    const drawn = (ids: readonly string[]) =>
      ids.filter((id) => document.querySelector(`[data-testid="${id}"]`) !== null)
    const often = ['setting-deck', 'auto-reveal', 'profile-name', 'pref-sound']
    const rarely = {
      room: ['setting-countdown', 'setting-timer', 'setting-reactions', 'lock-typed', 'book-name'],
      device: ['theme', 'language', 'pref-calm', 'pref-haptics', 'pref-notices', 'pref-reset'],
    }
    expect(drawn(often)).toEqual(often)
    expect(drawn([...rarely.room, ...rarely.device])).toEqual([])
    const more = (group: string) =>
      document.querySelector(`[data-testid="settings-more"][data-group="${group}"]`)!
    await ann.click(more('room'))
    expect(drawn(rarely.room)).toEqual(rarely.room)
    expect(drawn(rarely.device)).toEqual([])
    await ann.click(more('device'))
    expect(drawn(rarely.device)).toEqual(rarely.device)
    await ann.unmount()
  })

  test('sound is on on a new device, as in v1, and says it starts after the first tap', async () => {
    const world = createWorld()
    const fresh = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.20',
      profile: 'Ann',
    })
    await fresh.click(fresh.byId('open-settings'))
    await unfoldSettings(fresh)
    expect(on('pref-sound')).toBe(true)
    expect(on('pref-calm')).toBe(false)
    expect(on('pref-haptics')).toBe(true)
    expect(fresh.byId('settings-device').textContent).toContain('Sound starts after your first tap')
    await fresh.unmount()

    const returning = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.21',
      storage: { username: 'Ben', isPlaySound: 'true' },
    })
    await returning.click(returning.byId('open-settings'))
    await unfoldSettings(returning)
    expect(on('pref-sound')).toBe(true)
    expect(returning.env.store.prefs.get().sound).toBe(true)
    await returning.unmount()
  })

  test('the table receives sound, calm mode, haptics and reduced motion as set, and no view', async () => {
    const { Table } = await import('../../table-entry.ts')
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.22',
      profile: 'Ann',
      reducedMotion: false,
    })
    type Fiber = {
      readonly type: unknown
      /** The lazy wrapper for a component loaded on demand, as the table is. */
      readonly elementType: unknown
      readonly memoizedProps: { readonly preferences?: unknown }
      readonly child: Fiber | null
      readonly sibling: Fiber | null
    }
    const find = (fiber: Fiber | null): Fiber | null =>
      fiber === null || fiber.elementType === Table
        ? fiber
        : (find(fiber.child) ?? find(fiber.sibling))
    const received = () => find(ann.root() as Fiber)?.memoizedProps.preferences
    expect(received()).toEqual({
      calm: false,
      reducedMotion: false,
      sound: true,
      haptics: true,
      theme: 'light',
    })
    await ann.click(ann.byId('open-settings'))
    await unfoldSettings(ann)
    // The device settings hold the four switches and the reset, and no layout control.
    expect(
      [...document.querySelectorAll('[data-testid^="pref-"]')].map((el) =>
        el.getAttribute('data-testid'),
      ),
    ).toEqual(['pref-sound', 'pref-calm', 'pref-haptics', 'pref-notices', 'pref-reset'])
    await ann.click(shown('pref-sound'))
    await ann.click(shown('pref-haptics'))
    expect(received()).toEqual({
      calm: false,
      reducedMotion: false,
      sound: false,
      haptics: false,
      theme: 'light',
    })
    await ann.click(shown('pref-calm'))
    expect(received()).toMatchObject({ calm: true, reducedMotion: true, sound: false })
    expect(ann.env.store.prefs.get()).toMatchObject({
      calm: true,
      sound: false,
      haptics: false,
    })
    await ann.unmount()
  })

  test("Reset to defaults restores this device's four preferences after a confirmation, and leaves the room alone", async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.28',
      profile: 'Ann',
    })
    await ann.click(ann.byId('open-settings'))
    await unfoldSettings(ann)
    await ann.choose(shown('setting-deck'), 't-shirt')
    await ann.click(shown('pref-sound'))
    await ann.click(shown('pref-calm'))
    await ann.click(shown('pref-haptics'))
    await ann.click(shown('pref-notices'))
    await ann.choose(shown('language'), 'de')
    const changed = ann.env.store.prefs.get()
    expect(changed).toMatchObject({ sound: false, calm: true, haptics: false, notices: false })

    // Nothing is reset before the question is answered, and no is an answer.
    expect(document.querySelector('[data-testid="pref-reset-confirm"]')).toBeNull()
    await ann.click(shown('pref-reset'))
    expect(ann.env.store.prefs.get()).toEqual(changed)
    await ann.click(shown('pref-reset-cancel'))
    expect(document.querySelector('[data-testid="pref-reset-confirm"]')).toBeNull()
    expect(ann.env.store.prefs.get()).toEqual(changed)

    await ann.click(shown('pref-reset'))
    await ann.click(shown('pref-reset-confirm'))
    expect(ann.env.store.prefs.get()).toEqual({
      ...changed,
      sound: DEFAULT_PREFS.sound,
      calm: DEFAULT_PREFS.calm,
      haptics: DEFAULT_PREFS.haptics,
      notices: DEFAULT_PREFS.notices,
    })
    expect(on('pref-sound')).toBe(true)
    expect(on('pref-calm')).toBe(false)
    expect(on('pref-haptics')).toBe(true)
    expect(on('pref-notices')).toBe(true)
    expect(document.querySelector('[data-testid="pref-reset-confirm"]')).toBeNull()
    // The room's settings are everyone's: the deck stays.
    expect((shown('setting-deck') as HTMLSelectElement).value).toBe('t-shirt')
    await ann.choose(shown('language'), 'en')
    await ann.unmount()
  })

  test('Deutsch changes every string in place; Español is translated and marked beta', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.23',
      profile: 'Ann',
    })
    await ann.click(ann.byId('open-settings'))
    await unfoldSettings(ann)
    const address = ann.address()
    const english = words()
    await ann.choose(shown('language'), 'de')
    const german = words()
    // What reads the same in both: names, words German shares, and the live region, which keeps what it said.
    const SHARED = new Set([
      'Ann',
      'Test room',
      'Vibration',
      'Fibonacci',
      'Name',
      'System',
      'Details (optional)',
      'Connected.',
      // basalt-ui's own words: the harness mounts no BasaltRoot, which loads the language's pack in the app.
      'Drag, or press the up and down arrow keys to move',
      'Drop a file here or',
      'browse',
    ])
    expect(english.filter((word) => german.includes(word) && !SHARED.has(word))).toEqual([])
    expect(german).toContain('Dieser Raum')
    expect(ann.address()).toBe(address)
    expect(document.querySelector('[data-testid="language-beta"]')).toBeNull()

    await ann.choose(shown('language'), 'es')
    expect(shown('language-beta').textContent).toContain('beta')
    expect(shown('language-catalogue').getAttribute('href')).toBe(
      'https://github.com/jkrumm/free-planning-poker/tree/master/packages/i18n/locales',
    )
    expect(shown('language-catalogue').textContent).toContain('es.po')
    expect(words()).toContain('Esta sala')
    expect(ann.address()).toBe(address)
    await ann.choose(shown('language'), 'en')
    await ann.unmount()
  })

  test('a locked room draws no room, profile, lock or address settings, only the device group', async () => {
    const world = createWorld({ code: 'blue sky' })
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.29',
      profile: 'Ann',
      hash: encodeURIComponent('blue sky'),
    })
    const ben = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.30',
      profile: 'Ben',
    })
    expect(ben.byId('status').dataset['status']).toBe('locked')
    await ben.click(ben.byId('open-settings'))
    expect(document.querySelector('[data-testid="settings-room"]')).toBeNull()
    expect(document.querySelector('[data-testid="settings-profile"]')).toBeNull()
    expect(document.querySelector('[data-section="access"]')).toBeNull()
    expect(document.querySelector('[data-section="address"]')).toBeNull()
    expect(document.querySelector('[data-testid="settings-device"]')).not.toBeNull()
    await ann.unmount()
    await ben.unmount()
  })

  test('the profile renames the seat at once', async () => {
    const world = createWorld()
    // Below 700 px the settings and the people are each a sheet.
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.26',
      profile: 'Ann',
      width: 360,
    })
    const ben = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.27',
      profile: 'Ben',
    })
    await ann.click(ann.byId('phone-more'))
    // In the menu: ben's rail has a button of the same id.
    await ann.click(document.querySelector('[role="menu"] [data-testid="open-settings"]')!)
    await unfoldSettings(ann)
    await ann.type(shown('profile-name'), '  Anna  ')
    await ann.submit(shown('profile-name'))
    expect(ben.allById('seat-name').map((name) => name.textContent)).toContain('Anna')
    expect(ann.env.store.profile.get()?.name).toBe('Anna')
    await press(world, 'Escape')
    await ann.click(ann.byId('phone-people'))
    // The people's own field holds the new name, so it cannot send the old one back.
    expect(
      document.querySelector<HTMLInputElement>(
        '[data-testid="panel-sheet"] [data-testid="rename-input"]',
      )?.value,
    ).toBe('Anna')
    await press(world, 'Escape')

    await ben.type(ben.byId('rename-input'), 'Benno')
    await ben.submit(ben.byId('rename'))
    await ann.click(ann.byId('phone-people'))
    expect(
      [...document.querySelectorAll('[data-testid="panel-sheet"] [data-testid="seat-name"]')].map(
        (name) => name.textContent,
      ),
    ).toContain('Benno')
    await ann.unmount()
    await ben.unmount()
  })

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
    await unfoldSettings(ann)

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
    await unfoldSettings(ben)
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

  test('Fruit and Animals stand beside the built-in decks, and picking one deals its cards to every hand', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '192.0.2.61',
      profile: 'Ann',
    })
    const ben = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '192.0.2.62',
      profile: 'Ben',
    })
    await ann.click(ann.byId('open-settings'))
    await ann.choose(shown('setting-deck'), 'animals')
    expect((shown('setting-deck') as HTMLSelectElement).value).toBe('animals')
    expect(document.querySelector('[data-testid="custom-deck"]')).toBeNull()
    expect(ben.allById('card').map((card) => card.dataset['card'])).toEqual([
      ...THEMED_DECKS.animals.cards.map((card) => card.label),
      '?',
      '☕',
    ])
    // Custom opens the field on the cards the room has, so a themed deck is a start for one's own.
    await ann.choose(shown('setting-deck'), 'custom')
    expect((shown('custom-deck') as HTMLInputElement).value).toBe('🐭=1 🐰=2 🐶=3 🐴=5 🐘=8 🐋=13')
    await ann.choose(shown('setting-deck'), 'fruit')
    expect(ben.allById('card')[0]!.dataset['card']).toBe('🫐')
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
    await unfoldSettings(ann)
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
    await unfoldSettings(ann)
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
