import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act as flush } from 'react'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import { unfoldSettings } from '../../test/unfold.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../test/harness.tsx')
const { anywhere, found } = await import('../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

/** The palette's rows: its dialog is a chunk basalt-ui loads on the first opening, later than the click on a busy host. */
// Outside `act`: inside it React holds the chunk's render back until the callback ends.
const paletteDrawn = () =>
  new Promise<void>((resolve) => {
    const drawn = () =>
      document.querySelector('[role="dialog"]')?.textContent?.includes('Open people') === true
    if (drawn()) return resolve()
    const observer = new MutationObserver(() => {
      if (!drawn()) return
      observer.disconnect()
      resolve()
    })
    observer.observe(document.body, { childList: true, subtree: true })
  })

/** Every element with this id in the document: a sheet and the palette render outside the seat's container. */
const inDocument = (id: string) => document.querySelectorAll(`[data-testid="${id}"]`).length

describe('the room shell and its registry', () => {
  test('a feature of one directory and one line shows its header item, panel, settings section, dock, table center, screen and command; without the line, none', async () => {
    const [{ featuresOf }, app, sample] = await Promise.all([
      import('./registry.ts'),
      import('../features/index.ts'),
      import('../../test/sample-features/index.ts'),
    ])
    const seen = async (registered: boolean) => {
      const world = createWorld()
      const features = featuresOf(registered ? { ...app, ...sample } : { ...app })
      const options = { path: `/room/${ADDRESS}`, features }
      // Below 700 px a panel no rail icon opens is a sheet of its own, opened by the feature; the rail opens only its ids.
      const ann = await openSeat(world, {
        ...options,
        width: 360,
        ip: '203.0.113.1',
        profile: 'Ann',
      })
      const ben = await openSeat(world, { ...options, ip: '203.0.113.2', profile: 'Ben' })
      // The bar's items and the strip under the table stand from 700 px; the table's centre at every width.
      const shown = {
        header: ben.maybeById('sample-header') !== null,
        panel: false,
        dock: ben.maybeById('sample-dock') !== null,
        center: ann.maybeById('sample-center') !== null,
        section: false,
        command: false,
        screen: false,
      }
      const escape = () =>
        flush(async () => {
          document.body.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }),
          )
        })
      const center = ann.maybeById('sample-center')
      if (center !== null) await ann.click(center)
      shown.panel = inDocument('sample-panel') > 0
      await escape()
      await ann.click(ann.byId('phone-more'))
      // In the menu: ben's rail has a button of the same id.
      await ann.click(document.querySelector('[role="menu"] [data-testid="open-settings"]')!)
      await unfoldSettings(ann)
      shown.section = inDocument('sample-section') > 0
      await flush(async () => {
        document.body.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }),
        )
      })
      await ann.click(ann.byId('help'))
      const palette = document.querySelector<HTMLElement>('[data-testid="help-shortcuts"]')
      if (palette !== null) await ann.click(palette)
      await paletteDrawn()
      shown.command = document.body.textContent?.includes('Ping the sample') ?? false
      await ben.click(
        ben.allById('kick').find((button) => button.closest('[data-self="false"]') !== null)!,
      )
      await ben.click(found('kick-confirm')!)
      shown.screen = ann.maybeById('sample-screen') !== null
      await ann.unmount()
      await ben.unmount()
      return shown
    }
    expect(await seen(true)).toEqual({
      header: true,
      panel: true,
      dock: true,
      center: true,
      section: true,
      command: true,
      screen: true,
    })
    expect(await seen(false)).toEqual({
      header: false,
      panel: false,
      dock: false,
      center: false,
      section: false,
      command: false,
      screen: false,
    })
  })

  test('a part that is not fetched ahead waits until it is drawn', async () => {
    const { deferred, loadDeferred, prefetchDeferred } = await import('./deferred.tsx')
    let asked = 0
    const load = async () => {
      asked += 1
      return { Late: () => null }
    }
    deferred(load, 'Late', { ahead: false })
    prefetchDeferred()
    expect(asked).toBe(0)
    await loadDeferred()
    expect(asked).toBe(1)
  })

  test('a part that does not load leaves the table, says so once and offers a reload', async () => {
    const [{ deferred, loadDeferred }, { featuresOf }, app] = await Promise.all([
      import('./deferred.tsx'),
      import('./registry.ts'),
      import('../features/index.ts'),
    ])
    let broken = true
    const Section = deferred(
      () =>
        broken
          ? Promise.reject(new Error('the chunk is gone'))
          : Promise.resolve({ Late: () => <p data-testid="late">{null}</p> }),
      'Late',
    )
    const late = {
      id: 'late',
      settings: [{ group: 'device' as const, order: 99, Section }],
    }
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.1',
      profile: 'Ann',
      features: featuresOf({ ...app, late }),
    })
    expect(ann.allById('part-failed').length).toBe(1)
    expect(ann.byId('table')).toBeTruthy()
    expect(ann.byId('part-reload')).toBeTruthy()
    // The section's place, mounted while its part is missing.
    await ann.click(ann.byId('open-settings'))
    await unfoldSettings(ann)
    expect(inDocument('late')).toBe(0)
    // Whoever asks again gets it, and the line goes: this also leaves no failure behind for the tests after.
    broken = false
    await flush(async () => {
      await loadDeferred()
    })
    expect(ann.maybeById('part-failed')).toBeNull()
    expect(inDocument('late')).toBe(1)
    await ann.unmount()
  })

  test('two features that claim one status screen do not load', async () => {
    const [{ featuresOf }, sample] = await Promise.all([
      import('./registry.ts'),
      import('../../test/sample-features/index.ts'),
    ])
    const twin = { ...sample.sample, id: 'twin' }
    expect(() => featuresOf({ ...sample, twin })).toThrow(
      'the screen of status kicked is claimed by the features sample and twin',
    )
  })

  test('an unknown path under a room is the not-found page, which connects to nothing', async () => {
    const world = createWorld()
    // The page loads lazily: its module is awaited first, so the seat's first render shows it.
    await import('../features/lobby/not-found.tsx')
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}/nothing`,
      ip: '203.0.113.7',
      profile: 'Ann',
    })
    expect(ann.byId('back-to-rooms')).toBeTruthy()
    expect(ann.maybeById('status')).toBeNull()
    expect(ann.sockets).toHaveLength(0)
    await ann.unmount()
  })

  test("the tab title follows the room's display name", async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.3',
      profile: 'Ann',
    })
    expect(document.title).toBe('Test room')
    await ann.click(ann.byId('open-settings'))
    await unfoldSettings(ann)
    await ann.type(anywhere('room-title'), 'Sprint 42')
    await ann.submit(anywhere('room-title-save'))
    expect(document.title).toBe('Sprint 42')
    expect(ann.container.querySelector('h1')?.textContent).toBe('Sprint 42')
    await ann.unmount()
  })

  test('a device without a name joins with the suggestion, and a returning name takes its lost seat back', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.4',
      profile: 'Ann',
    })
    const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '203.0.113.5' })
    const suggested = (ben.byId('name-input') as HTMLInputElement).value
    expect(suggested).toMatch(/^Guest \d\d$/)
    await ben.submit(ben.byId('join-room'))
    expect(ann.allById('seat-name').map((name) => name.textContent)).toEqual(['Ann', suggested])
    const index = ann.allById('seat').at(-1)?.dataset['seat']
    await ben.unmount()
    // Ben's device lost its secret; Ben comes back on another one with the same name.
    await world.advance(5_000)
    const again = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '203.0.113.6' })
    await again.type(again.byId('name-input'), suggested)
    await again.submit(again.byId('join-room'))
    expect(again.byId('status').dataset['status']).toBe('live')
    expect(
      again.container
        .querySelector('[data-testid="seat"][data-self="true"]')
        ?.getAttribute('data-seat'),
    ).toBe(index)
    expect(ann.allById('seat')).toHaveLength(2)
    await again.unmount()
    await ann.unmount()
  })
})
