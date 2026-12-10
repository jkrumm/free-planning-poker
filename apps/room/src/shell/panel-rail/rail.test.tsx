import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act as flush } from 'react'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { anywhere, press } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

describe('the panel rail (docs/v9/UX.md, Layout by size)', () => {
  type Tab = Awaited<ReturnType<typeof openSeat>>
  const path = `/room/${ADDRESS}`
  /** The rail's button of a panel: Settings keeps the bar's old id, the others are `open-panel`. */
  const icon = (seat: Tab, panel: string) =>
    seat.byId('rail').querySelector<HTMLElement>(`button[data-panel="${panel}"]`)!
  const shown = (seat: Tab) => seat.allById('panel').map((panel) => panel.dataset['panel'])
  const marked = (seat: Tab) =>
    [...seat.byId('rail').querySelectorAll<HTMLElement>('button[aria-pressed="true"]')].map(
      (button) => button.dataset['panel'],
    )
  /** The count stands beside its button, which it describes. */
  const badge = (seat: Tab, panel: string) =>
    icon(seat, panel)
      .closest('span.relative')!
      .querySelector<HTMLElement>('[data-testid="rail-badge"]')

  test('from 700 px four icons open one panel at a time, closed on a new device and remembered on it', async () => {
    const world = createWorld()
    const ann = await openSeat(world, { path, ip: '192.0.2.120', profile: 'Ann', panel: null })
    expect(
      [...ann.byId('rail').querySelectorAll<HTMLElement>('button')].map(
        (button) => button.dataset['panel'],
      ),
    ).toEqual(['people', 'topics', 'insights', 'settings'])
    expect(shown(ann)).toEqual([])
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
    expect(ann.byId('panel').contains(ann.byId('settings-sheet'))).toBe(true)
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
    expect(badge(ann, 'people')).toBeNull()
    await ben.click(ben.byId('role-toggle'))
    expect(badge(ann, 'people')?.dataset['count']).toBe('1')
    expect(badge(ann, 'people')?.textContent).toContain('1 spectator')

    const open = () => Number(badge(ann, 'topics')?.dataset['count'] ?? 0)
    const before = open()
    await ann.type(ann.byId('topic-paste'), 'Checkout\nSearch')
    await ann.submit(ann.byId('topic-paste'))
    expect(open()).toBe(before + 2)
    expect(badge(ann, 'topics')?.textContent).toContain(`${before + 2} open topics`)
    await ann.click(ann.allById('card').find((card) => card.dataset['card'] === '5')!)
    // The one player's reveal is a consensus, which decides the topic.
    await ann.click(ann.byId('centre-reveal'))
    expect(open()).toBe(before + 1)
    await ann.unmount()
    await ben.unmount()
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
    expect(wide.byId('panel').dataset['docking']).toBe('push')
    expect(wide.byId('panel').style.getPropertyValue('--rail-panel-w')).toBe('400px')
    const regular = await openSeat(world, { path, ip: '192.0.2.128', profile: 'Ben', width: 1000 })
    expect(regular.byId('panel').dataset['docking']).toBe('float')
    expect(regular.byId('panel').style.getPropertyValue('--rail-panel-w')).toBe('320px')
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
    expect(ann.maybeById('rail')).toBeNull()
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
    [...document.querySelectorAll<HTMLElement>('[data-testid="bar-tip"]')].map((tip) => [
      tip.querySelector('p')?.textContent,
      tip.querySelector('p + p')?.textContent,
      [...tip.querySelectorAll('kbd')].map((key) => key.textContent).join(' '),
    ])

  test('an icon has no native title; its tip is the room tip with a name, a line and the key, on hover and on focus', async () => {
    const world = createWorld()
    const ann = await openSeat(world, { path, ip: '192.0.2.130', profile: 'Ann', panel: null })
    for (const button of ann.byId('rail').querySelectorAll('button'))
      expect(button.hasAttribute('title')).toBe(false)
    const tip = async (panel: string) => {
      await flush(async () => {
        icon(ann, panel).parentElement!.dispatchEvent(
          new PointerEvent('pointermove', { pointerType: 'mouse' }),
        )
      })
      await world.advance(700)
    }
    await tip('people')
    expect(tips().map(([name, , key]) => [name, key])).toEqual([['People', 'P']])
    expect(tips()[0]![1]).not.toBe('')
    await flush(async () => {
      icon(ann, 'people').parentElement!.dispatchEvent(
        new PointerEvent('pointerleave', { pointerType: 'mouse' }),
      )
    })
    await world.advance(700)
    expect(tips()).toEqual([])
    // The key the room binds to each icon is the key the tip names.
    for (const [panel, name, key] of [
      ['topics', 'Topics', 'T'],
      ['insights', 'Insights', 'I'],
      ['settings', 'Settings', 'S'],
    ] as const) {
      await flush(async () => icon(ann, panel).focus())
      await world.advance(700)
      expect(tips().map(([found, , keys]) => [found, keys])).toEqual([[name, key]])
      await press(world, 'Escape')
      expect(tips()).toEqual([])
    }
    await ann.unmount()
  })

  test('an opening has the panel and its content in the page when its slide starts: one layout, then a move', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path,
      ip: '192.0.2.131',
      profile: 'Ann',
      panel: null,
      width: 1280,
      reducedMotion: false,
    })
    const started: (boolean | null)[] = []
    const watch = new MutationObserver(() => {
      const box = document.querySelector<HTMLElement>('[data-testid="panel"]')
      if (box === null || box.style.transform === '' || started.length > 0) return
      started.push(box.querySelector('[data-testid="topic-queue"]') !== null)
    })
    watch.observe(document.body, { attributes: true, attributeFilter: ['style'], subtree: true })
    await ann.click(icon(ann, 'topics'))
    await world.advance(100)
    watch.disconnect()
    expect(started, 'the panel slides in, with the content already in it').toEqual([true])
    await ann.unmount()
  })

  test('calm mode stills the rail as the system setting does: the panel fades in and nothing moves', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path,
      ip: '192.0.2.132',
      profile: 'Ann',
      panel: null,
      width: 1280,
      reducedMotion: false,
      remember: (store) => store.prefs.set({ ...store.prefs.get(), calm: true }),
    })
    // A slide writes a transform on the panel's box, a fade an opacity (the case above holds the slide).
    let moved = false
    let faded = false
    const watch = new MutationObserver(() => {
      const box = document.querySelector<HTMLElement>('[data-testid="panel"]')
      if (box === null) return
      moved ||= box.style.transform !== ''
      faded ||= box.style.opacity !== ''
    })
    watch.observe(document.body, { attributes: true, attributeFilter: ['style'], subtree: true })
    await ann.click(icon(ann, 'topics'))
    await world.advance(100)
    watch.disconnect()
    expect(moved, 'the panel does not move').toBe(false)
    expect(faded, 'the panel fades in').toBe(true)
    await ann.unmount()
  })
})
