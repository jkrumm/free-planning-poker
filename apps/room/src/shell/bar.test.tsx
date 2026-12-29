import { afterAll, beforeAll, describe, expect, jest, test } from 'bun:test'
import { act as flush } from 'react'
import { registerDom, unregisterDom, useFakeTimers } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../test/harness.tsx')
const { anywhere, found, press, railPanel } = await import('../../test/helpers.ts')
// The tip is a chunk of its own: loaded before any clock is faked, or it never arrives, and outside any test's timeout.
const { preloadRichTooltip } = await import('basalt-ui/ui/tooltip')
await preloadRichTooltip()
// So is the palette's dialog, which a slow transpile delivered after the test had looked for it. basalt-ui exports no
// preload for it, so it is loaded by its file.
await import(
  `${import.meta.dir}/../../node_modules/basalt-ui/dist/shell/commands/palette-dialog.js`
)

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
    [...document.querySelectorAll<HTMLElement>('[data-slot="tooltip-content"]')].map((tip) => [
      tip.querySelector('span > span')?.textContent,
      tip.querySelector(':scope > span + span')?.textContent,
      [...tip.querySelectorAll('kbd')].map((key) => key.textContent).join(' '),
    ])
  /** The part's tip waits on the page's own timers, not the world's clock. */
  const wait = () => flush(async () => void jest.advanceTimersByTime(700))
  /** The pointer comes onto a control, or leaves it, as a browser tells it. */
  const point = async (element: Element, type: 'pointerover' | 'pointerout') => {
    await flush(async () => {
      element.dispatchEvent(new PointerEvent(type, { pointerType: 'mouse', bubbles: true }))
    })
    await wait()
  }
  /** Focus as Tab or an arrow brings it. */
  const reach = async (element: HTMLElement) => {
    await flush(async () => {
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
      element.focus()
    })
    await wait()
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
    expect(railPanel(ann).dataset['panel']).toBe('feedback')

    await ann.click(ann.byId('help'))
    await ann.click(anywhere('help-shortcuts'))
    await world.advance(500)
    // The command palette, which lists every chord.
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Open topics')
    await ann.unmount()
  })

  /** The link of an open menu: its words, where it goes and that it leaves this tab, and the seat, alone. */
  const documentation = () => {
    const link = anywhere('help-docs')
    return [link.textContent, link.getAttribute('href'), link.getAttribute('target')]
  }
  const DOCS = ['Documentation', '/docs', '_blank']

  test('the help menu links the documentation in a new tab, on a phone too', async () => {
    const { world, ann } = await open('192.0.2.210')
    await ann.click(ann.byId('help'))
    expect(documentation()).toEqual(DOCS)
    await ann.unmount()

    const phone = await openSeat(world, { path, ip: '192.0.2.211', profile: 'Bo', width: 360 })
    await phone.click(phone.byId('help'))
    expect(documentation()).toEqual(DOCS)
    await phone.unmount()
  })

  test('the room menu of a phone on a status screen links the documentation too', async () => {
    const world = createWorld({ code: 'Tür #1' })
    const ann = await openSeat(world, { path, ip: '192.0.2.212', profile: 'Cy', width: 360 })
    await ann.click(ann.byId('room-menu'))
    expect(documentation()).toEqual(DOCS)
    await ann.unmount()
  })

  test('hovering an icon shows its name, a line and its key; leaving ends it', async () => {
    const { ann } = await open('192.0.2.201')
    useFakeTimers()
    for (const [id, tip] of [
      ['home', ['Your rooms', 'Saved on this device only', '']],
      ['invite', ['Invite', 'Copy the link to this room', '']],
      ['switcher', ['Switch room', undefined, '']],
      ['help', ['Help', 'Shortcuts and feedback', '?']],
    ] as const) {
      await point(ann.byId(id), 'pointerover')
      expect(tips()).toEqual([[...tip]])
      await point(ann.byId(id), 'pointerout')
      expect(tips()).toEqual([])
    }
    jest.useRealTimers()
    await ann.unmount()
  })

  test('a press runs the action and leaves no tip; focus shows the tip and Escape ends it', async () => {
    const { world, ann } = await open('192.0.2.202')
    useFakeTimers()
    await point(ann.byId('invite'), 'pointerover')
    await tap(ann, world, ann.byId('invite'))
    expect(found('invite-panel') === null).toBe(false)
    expect(tips()).toEqual([])
    // Escape closes the panel and gives the button its focus back: that is no new visit, so no tip.
    await press(world, 'Escape')
    await flush(async () => {
      ann.byId('invite').blur()
      ann.byId('invite').focus()
    })
    await wait()
    expect(tips()).toEqual([])
    // With the button's own panel open, the pointer coming back shows no tip over it.
    await tap(ann, world, ann.byId('invite'))
    await point(ann.byId('invite'), 'pointerout')
    await point(ann.byId('invite'), 'pointerover')
    expect(tips()).toEqual([])
    await press(world, 'Escape')

    await point(ann.byId('help'), 'pointerover')
    await tap(ann, world, ann.byId('help'))
    expect(found('help-shortcuts') === null).toBe(false)
    expect(tips()).toEqual([])
    await press(world, 'Escape')

    await reach(ann.byId('switcher'))
    expect(tips().map(([name]) => name)).toEqual(['Switch room'])
    await press(world, 'Escape')
    expect(tips()).toEqual([])

    // Focus that moves on takes the tip with it.
    await reach(ann.byId('home'))
    expect(tips().map(([name]) => name)).toEqual(['Your rooms'])
    await flush(async () => ann.byId('home').blur())
    await wait()
    expect(tips()).toEqual([])
    jest.useRealTimers()
    await ann.unmount()
  })

  test('below 700 px the phone frame keeps the help button; settings and panels are in the dock’s menu', async () => {
    const { world, ann } = await open('192.0.2.203', 360)
    expect(ann.maybeById('room-menu')).toBeNull()
    await ann.click(ann.byId('help'))
    expect(found('help-shortcuts')?.textContent).toBe('Shortcuts')
    expect(found('help-feedback')?.textContent).toBe('Send feedback')
    await press(world, 'Escape')
    await ann.click(ann.byId('phone-more'))
    expect(found('open-settings') === null).toBe(false)
    expect(found('open-palette')).toBeNull()
    await ann.unmount()
  })
})
