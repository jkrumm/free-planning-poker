import { afterAll, beforeAll, describe, expect, jest, test } from 'bun:test'
import { act as flush } from 'react'
import { registerDom, unregisterDom, useFakeTimers } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../test/harness.tsx')
const { anywhere, press, railButton, railPanel, STRIP } = await import('../../test/helpers.ts')
// The tip is a chunk of its own: loaded before any clock is faked, or it never arrives, and outside any test's timeout.
const { preloadRichTooltip } = await import('basalt-ui/ui/tooltip')
await preloadRichTooltip()

beforeAll(registerDom)
afterAll(unregisterDom)

describe('the panel rail (docs/v9/UX.md, Layout by size)', () => {
  type Tab = Awaited<ReturnType<typeof openSeat>>
  const path = `/room/${ADDRESS}`
  const icon = railButton
  const buttons = (seat: Tab) => [
    ...seat.container.querySelectorAll<HTMLElement>(`${STRIP} button`),
  ]
  const shown = (seat: Tab) =>
    [...seat.container.querySelectorAll<HTMLElement>('[data-slot="panel-rail-panel"]')].map(
      (panel) => panel.dataset['panel'],
    )
  const marked = (seat: Tab) =>
    buttons(seat)
      .filter((button) => button.getAttribute('aria-pressed') === 'true')
      .map((button) => button.dataset['panel'])
  /** The count stands beside its button, which it describes. */
  const badge = (seat: Tab, panel: string) =>
    icon(seat, panel)
      .closest('span.relative')!
      .querySelector<HTMLElement>('[data-slot="panel-rail-badge"]')
  /** The number on the chip; its words stand beside it for a screen reader. */
  const countOf = (found: HTMLElement | null) =>
    found?.querySelector('[aria-hidden="true"]')?.textContent

  test('from 700 px four icons open one panel at a time, closed on a new device and remembered on it', async () => {
    const world = createWorld()
    const ann = await openSeat(world, { path, ip: '192.0.2.120', profile: 'Ann', panel: null })
    expect(buttons(ann).map((button) => button.dataset['panel'])).toEqual([
      'people',
      'topics',
      'insights',
      'settings',
    ])
    expect(shown(ann)).toEqual([])
    // The strip is the one landmark of the rail, drawn by basalt-ui.
    const named = [...ann.container.querySelectorAll('nav')].filter(
      (nav) => nav.getAttribute('aria-label') === 'Panels',
    )
    expect(named.map((nav) => nav.getAttribute('data-slot'))).toEqual(['panel-rail-strip'])
    // The people list is a panel now: nothing of it stands beside or under the table.
    expect(ann.maybeById('seats')).toBeNull()
    expect(marked(ann)).toEqual([])

    await ann.click(icon(ann, 'people'))
    expect(shown(ann)).toEqual(['people'])
    expect(ann.byId('seats')).toBeDefined()
    expect(marked(ann)).toEqual(['people'])
    await ann.click(icon(ann, 'topics'))
    expect(shown(ann)).toEqual(['topics'])
    expect(ann.byId('topic-queue')).toBeDefined()
    expect(ann.maybeById('seats')).toBeNull()
    await ann.click(icon(ann, 'settings'))
    expect(shown(ann)).toEqual(['settings'])
    expect(marked(ann)).toEqual(['settings'])
    expect(railPanel(ann).contains(ann.byId('settings-sheet'))).toBe(true)
    expect(ann.env.store.prefs.get().panel).toBe('settings')
    // The marked icon closes its panel.
    await ann.click(icon(ann, 'settings'))
    expect(shown(ann)).toEqual([])
    expect(ann.env.store.prefs.get().panel).toBeNull()
    await ann.click(icon(ann, 'insights'))
    expect(ann.stored()).toContain('insights')
    // The bar keeps no settings button and no menu: the feedback form is behind its help button.
    expect(ann.allById('open-settings')).toEqual([icon(ann, 'settings')])
    expect(ann.maybeById('room-menu')).toBeNull()
    await ann.unmount()
  })

  test('settings are one gear wherever the room offers them: the rail draws it, as the phone frame does', async () => {
    const world = createWorld()
    const ann = await openSeat(world, { path, ip: '192.0.2.129', profile: 'Ann', panel: null })
    const drawn = icon(ann, 'settings').querySelector('svg')!.getAttribute('class')
    expect(drawn).toContain('lucide-settings')
    expect(drawn).not.toContain('lucide-settings-2')
    await ann.unmount()
  })

  test('P, T, I and S open their panel, backslash closes it, and Escape in a panel goes back to the table', async () => {
    const world = createWorld()
    const ann = await openSeat(world, { path, ip: '192.0.2.121', profile: 'Ann', panel: null })
    expect(ann.byId('room').dataset['keys']).toBe('ready')
    await press(world, 'p')
    expect(shown(ann)).toEqual(['people'])
    await press(world, 't')
    expect(shown(ann)).toEqual(['topics'])
    await press(world, 'i')
    expect(shown(ann)).toEqual(['insights'])
    await press(world, 's')
    expect(shown(ann)).toEqual(['settings'])
    await press(world, '\\')
    expect(shown(ann)).toEqual([])
    expect(ann.env.store.prefs.get().panel).toBeNull()

    await press(world, 't')
    await flush(async () => ann.byId('topic-paste').focus())
    await press(world, 'Escape')
    expect(document.activeElement).toBe(ann.byId('table'))
    expect(shown(ann)).toEqual(['topics'])
    await ann.unmount()
  })

  test('People counts the spectators and Topics the topics without a final value; a zero shows no badge', async () => {
    const world = createWorld()
    const ann = await openSeat(world, { path, ip: '192.0.2.122', profile: 'Ann', panel: 'topics' })
    const ben = await openSeat(world, { path, ip: '192.0.2.123', profile: 'Ben' })
    const cleo = await openSeat(world, { path, ip: '192.0.2.130', profile: 'Cleo' })
    expect(badge(ann, 'people')).toBeNull()
    await ben.click(ben.byId('role-toggle'))
    expect(countOf(badge(ann, 'people'))).toBe('1')
    expect(badge(ann, 'people')?.textContent).toContain('1 spectator')

    const open = () => Number(countOf(badge(ann, 'topics')) ?? 0)
    const before = open()
    await ann.type(ann.byId('topic-paste'), 'Checkout\nSearch')
    await ann.submit(ann.byId('topic-paste'))
    expect(open()).toBe(before + 2)
    expect(badge(ann, 'topics')?.textContent).toContain(`${before + 2} open topics`)
    await ann.click(ann.allById('card').find((card) => card.dataset['card'] === '5')!)
    await cleo.click(cleo.allById('card').find((card) => card.dataset['card'] === '5')!)
    // Two players agree on 5: a consensus, which decides the topic.
    await ann.click(ann.byId('centre-reveal'))
    expect(open()).toBe(before + 1)
    await ann.unmount()
    await ben.unmount()
    await cleo.unmount()
  })

  test('?panel= opens its panel for the visit and stores nothing; summary is none, feedback marks no icon', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `${path}?panel=insights`,
      ip: '192.0.2.124',
      profile: 'Ann',
      panel: null,
    })
    expect(shown(ann)).toEqual(['insights'])
    expect(marked(ann)).toEqual(['insights'])
    expect(ann.env.store.prefs.get().panel).toBeNull()
    // The person's first pick takes over from the link, which does not come back after a close.
    await ann.click(icon(ann, 'topics'))
    expect(shown(ann)).toEqual(['topics'])
    await ann.click(icon(ann, 'topics'))
    expect(shown(ann)).toEqual([])
    const ben = await openSeat(world, {
      path: `${path}?panel=summary`,
      ip: '192.0.2.125',
      profile: 'Ben',
      panel: null,
    })
    expect(shown(ben)).toEqual([])
    const cleo = await openSeat(world, {
      path: `${path}?panel=feedback`,
      ip: '192.0.2.126',
      profile: 'Cleo',
      panel: null,
    })
    expect(shown(cleo)).toEqual(['feedback'])
    expect(cleo.byId('feedback-form')).toBeDefined()
    expect(marked(cleo)).toEqual([])
    for (const seat of [ann, ben, cleo]) await seat.unmount()
  })

  test('from 1280 px an open panel pushes the table, below it floats over the table at a width the table leaves', async () => {
    const world = createWorld()
    const wide = await openSeat(world, { path, ip: '192.0.2.127', profile: 'Ann', width: 1280 })
    expect(railPanel(wide).dataset['state']).toBe('docked')
    expect(railPanel(wide).style.getPropertyValue('--basalt-rail-panel-w')).toBe('400px')
    const regular = await openSeat(world, { path, ip: '192.0.2.128', profile: 'Ben', width: 1000 })
    expect(railPanel(regular).dataset['state']).toBe('overlay')
    expect(railPanel(regular).style.getPropertyValue('--basalt-rail-panel-w')).toBe('320px')
    await wide.unmount()
    await regular.unmount()
  })

  test('below 700 px nothing moves: no rail, the people and panels are the Room sheet and settings a sheet', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path,
      ip: '192.0.2.129',
      profile: 'Ann',
      width: 360,
      panel: 'topics',
    })
    expect(ann.container.querySelector(STRIP)).toBeNull()
    expect(shown(ann)).toEqual([])
    await press(world, 'p')
    expect(anywhere('seats').closest('[role="dialog"]')).not.toBeNull()
    await press(world, 'Escape')
    await ann.click(ann.byId('phone-more'))
    expect(
      [...document.querySelectorAll<HTMLElement>('[role="menu"] [data-testid="open-panel"]')].map(
        (item) => item.dataset['panel'],
      ),
    ).toEqual([])
    await ann.click(anywhere('open-settings'))
    expect(anywhere('settings-sheet').closest('[role="dialog"]')).not.toBeNull()
    await ann.unmount()
  })

  /** The tips on screen: each as its name, its line and the keys it names. */
  const tips = () =>
    [...document.querySelectorAll<HTMLElement>('[data-slot="tooltip"]')].map((tip) => [
      tip.querySelector('span > span')?.textContent,
      tip.querySelector(':scope > span + span')?.textContent,
      [...tip.querySelectorAll('kbd')].map((key) => key.textContent).join(' '),
    ])

  test('an icon has no native title; its tip has a name, a line and the key, on hover and on focus', async () => {
    const world = createWorld()
    const ann = await openSeat(world, { path, ip: '192.0.2.130', profile: 'Ann', panel: null })
    for (const button of buttons(ann)) expect(button.hasAttribute('title')).toBe(false)
    // The part's tip waits on the page's own timers.
    useFakeTimers()
    const wait = () => flush(async () => void jest.advanceTimersByTime(700))
    const hover = async (panel: string, type: 'pointerover' | 'pointerout') => {
      await flush(async () => {
        icon(ann, panel).dispatchEvent(
          new PointerEvent(type, { pointerType: 'mouse', bubbles: true }),
        )
      })
      await wait()
    }
    await hover('people', 'pointerover')
    expect(tips().map(([name, , key]) => [name, key])).toEqual([['People', 'P']])
    expect(tips()[0]![1]).not.toBe('')
    await hover('people', 'pointerout')
    expect(tips()).toEqual([])
    // The key the room binds to each icon is the key the tip names.
    for (const [panel, name, key] of [
      ['topics', 'Topics', 'T'],
      ['insights', 'Insights', 'I'],
      ['settings', 'Settings', 'S'],
    ] as const) {
      // Reached by keyboard, as Tab or an arrow does it.
      await flush(async () => {
        document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
        icon(ann, panel).focus()
      })
      await wait()
      expect(tips().map(([found, , keys]) => [found, keys])).toEqual([[name, key]])
      await press(world, 'Escape')
      expect(tips()).toEqual([])
    }
    jest.useRealTimers()
    await ann.unmount()
  })

  /**
   * Every Web Animation an opening starts, as it starts: what moves, by which properties, and whether the panel's content
   * was in it then. happy-dom reads no stylesheet, so the spring the part reads is set as basalt's tokens set it.
   */
  const opening = async (spring: string, ip: string) => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path,
      ip,
      profile: 'Ann',
      panel: null,
      width: 1280,
    })
    const started: {
      readonly panel: boolean
      readonly moves: boolean
      readonly content: boolean
    }[] = []
    const animate = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'animate')
    HTMLElement.prototype.animate = function record(
      this: HTMLElement,
      keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
    ) {
      started.push({
        panel: this.dataset['slot'] === 'panel-rail-panel',
        moves: JSON.stringify(keyframes).includes('translate'),
        content: this.querySelector('[data-testid="topic-queue"]') !== null,
      })
      return {} as Animation
    }
    const tokens = document.createElement('style')
    // happy-dom inherits no custom property from the root, so every element is given it.
    tokens.textContent = `* { --basalt-spring: ${spring}; }`
    document.head.append(tokens)
    try {
      await ann.click(icon(ann, 'topics'))
    } finally {
      tokens.remove()
      if (animate === undefined) delete (HTMLElement.prototype as { animate?: unknown }).animate
      else Object.defineProperty(HTMLElement.prototype, 'animate', animate)
      await ann.unmount()
    }
    return started
  }

  test('an opening has the panel and its content in the page when its slide starts: one layout, then a move', async () => {
    const started = await opening('500ms linear', '192.0.2.131')
    expect(started.filter((one) => one.panel)).toEqual([
      { panel: true, moves: true, content: true },
    ])
  })

  test('with motion stilled (calm mode and the system set the spring to 0 ms) the panel fades and nothing moves', async () => {
    const started = await opening('0ms linear', '192.0.2.132')
    expect(started.filter((one) => one.panel)).toEqual([
      { panel: true, moves: false, content: true },
    ])
    expect(started.filter((one) => one.moves)).toEqual([])
  })
})
