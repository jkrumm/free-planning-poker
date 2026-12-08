import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act as flush } from 'react'
import { registerDom, unregisterDom } from '../../test/dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../test/harness.tsx')
const { anywhere, found, press } = await import('../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

describe("the room's bar (docs/v9/UX.md, The frame and its look)", () => {
  type Tab = Awaited<ReturnType<typeof openSeat>>
  type World = ReturnType<typeof createWorld>
  const path = `/room/${ADDRESS}`
  const open = async (ip: string, width?: number) => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path,
      ip,
      profile: 'Ann',
      panel: null,
      ...(width === undefined ? {} : { width }),
    })
    return { world, ann }
  }
  /** The tips on screen: each as its name, its line and the keys it names. */
  const tips = () =>
    [...document.querySelectorAll<HTMLElement>('[data-testid="bar-tip"]')].map((tip) => [
      tip.querySelector('p')?.textContent,
      tip.querySelector('p + p')?.textContent,
      [...tip.querySelectorAll('kbd')].map((key) => key.textContent).join(' '),
    ])
  /** The pointer moves onto the box around a control, or leaves it, as a browser tells it. */
  const point = async (world: World, element: Element, type: 'pointermove' | 'pointerleave') => {
    await flush(async () => {
      element.parentElement!.dispatchEvent(new PointerEvent(type, { pointerType: 'mouse' }))
    })
    await world.advance(700)
  }
  /** As a mouse does it: down, up, click. */
  const tap = async (ann: Tab, world: World, element: Element) => {
    await flush(async () => {
      element.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true, pointerType: 'mouse' }),
      )
      element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))
    })
    await world.advance(20)
    await flush(async () => {
      element.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }))
    })
    await ann.click(element)
    await world.advance(700)
  }

  test('from 700 px a help button holds Shortcuts and Send feedback, and the room menu is gone', async () => {
    const { world, ann } = await open('192.0.2.200')
    expect(ann.maybeById('room-menu')).toBeNull()
    await ann.click(ann.byId('help'))
    expect(found('help-shortcuts')?.textContent).toBe('Shortcuts')
    expect(found('help-feedback')?.textContent).toBe('Send feedback')
    await ann.click(anywhere('help-feedback'))
    expect(ann.byId('panel').dataset['panel']).toBe('feedback')

    await ann.click(ann.byId('help'))
    await ann.click(anywhere('help-shortcuts'))
    await world.advance(500)
    // The command palette, which lists every chord.
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Open topics')
    await ann.unmount()
  })

  test('hovering an icon shows its name, a line and its key; leaving ends it', async () => {
    const { world, ann } = await open('192.0.2.201')
    for (const [id, tip] of [
      ['home', ['Your rooms', 'All the rooms on this device', '']],
      ['invite', ['Invite', 'Copy the link to this room', '']],
      ['switcher', ['Switch room', 'Jump to another room of this device', '']],
      ['help', ['Help', 'Shortcuts and feedback', '?']],
    ] as const) {
      await point(world, ann.byId(id), 'pointermove')
      expect(tips()).toEqual([[...tip]])
      await point(world, ann.byId(id), 'pointerleave')
      expect(tips()).toEqual([])
    }
    await ann.unmount()
  })

  test('a press runs the action and leaves no tip; focus shows the tip and Escape ends it', async () => {
    const { world, ann } = await open('192.0.2.202')
    await point(world, ann.byId('invite'), 'pointermove')
    await tap(ann, world, ann.byId('invite'))
    expect(found('invite-panel') === null).toBe(false)
    expect(tips()).toEqual([])
    // The pointer stirring over the pressed button, without having left it, is no new visit.
    await point(world, ann.byId('invite'), 'pointermove')
    expect(tips()).toEqual([])
    // Escape closes the panel and gives the button its focus back: that is no new visit, so no tip.
    await press(world, 'Escape')
    await flush(async () => {
      ann.byId('invite').blur()
      ann.byId('invite').focus()
    })
    expect(tips()).toEqual([])
    // With the button's own panel open, the pointer coming back shows no tip over it.
    await tap(ann, world, ann.byId('invite'))
    await point(world, ann.byId('invite'), 'pointerleave')
    await point(world, ann.byId('invite'), 'pointermove')
    expect(tips()).toEqual([])
    await press(world, 'Escape')

    await point(world, ann.byId('help'), 'pointermove')
    await tap(ann, world, ann.byId('help'))
    expect(found('help-shortcuts') === null).toBe(false)
    expect(tips()).toEqual([])
    await press(world, 'Escape')
    // The menu is closed again: still the same visit of the same pointer.
    await point(world, ann.byId('help'), 'pointermove')
    expect(tips()).toEqual([])

    await flush(async () => ann.byId('switcher').focus())
    await world.advance(700)
    expect(tips().map(([name]) => name)).toEqual(['Switch room'])
    await press(world, 'Escape')
    expect(tips()).toEqual([])

    // Tab takes the tip with it at once, so the focus goes to the next control.
    await point(world, ann.byId('home'), 'pointermove')
    await flush(async () => {
      ann.byId('home').dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
    })
    expect(tips()).toEqual([])
    await ann.unmount()
  })

  test('below 700 px the bar keeps its menu, which holds the shortcuts and the feedback form, and no help button', async () => {
    const { world, ann } = await open('192.0.2.203', 360)
    expect(ann.maybeById('help')).toBeNull()
    // The settings button that stands wherever the rail does not has its tip too, with its key.
    await point(world, ann.byId('open-settings'), 'pointermove')
    expect(tips()).toEqual([['Settings', 'The room and this device', 'S']])
    await point(world, ann.byId('open-settings'), 'pointerleave')
    await ann.click(ann.byId('room-menu'))
    expect(found('open-palette') === null).toBe(false)
    expect(
      document.querySelector('[data-testid="open-panel"][data-panel="feedback"]'),
    ).not.toBeNull()
    await ann.unmount()
  })
})
