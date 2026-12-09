import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '../../../test/dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { press, shown } = await import('../../../test/helpers.ts')
const { DEFAULT_PREFS } = await import('@fpp/room-client')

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
  test('sound is on on a new device, as in v1, and says it starts after the first tap', async () => {
    const world = createWorld()
    const fresh = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.20',
      profile: 'Ann',
    })
    await fresh.click(fresh.byId('open-settings'))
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
    // The device settings hold the four switches and the reset, and no layout control.
    expect(
      [...document.querySelectorAll('[data-testid^="pref-"]')].map((el) =>
        el.getAttribute('data-testid'),
      ),
    ).toEqual(['pref-calm', 'pref-sound', 'pref-haptics', 'pref-notices', 'pref-reset'])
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
})
