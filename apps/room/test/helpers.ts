import { unfoldSettings } from './unfold.ts'
/** What more than one render test file of the room uses. A test file loads it after its DOM, like the harness. */
import { act as flush } from 'react'
import { ADDRESS, createWorld, openSeat } from './harness.tsx'

export const created = async () => ({ status: 201, json: async () => ({ slug: ADDRESS }) })

export const refused = async () => ({ status: 400, json: async () => ({}) })

export const tooLong = async () => ({ status: 422, json: async () => ({}) })

export const saved = async () => ({ status: 200, json: async () => ({}) })

/** An element of a sheet or a popover, which render outside the seat's container. */
export const anywhere = (id: string): HTMLElement => {
  const element = document.querySelector<HTMLElement>(`[data-testid="${id}"]`)
  if (element === null) throw new Error(`no element ${id} in the document`)
  return element
}

export const linkOf = (seat: { readonly byId: (id: string) => HTMLElement }) =>
  (seat.byId('invite-link') as HTMLInputElement).value

export const found = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`)

/** A key where the focus is, as a browser sends it. Every app of the page hears it: key tests open one seat. */
export const press = async (world: ReturnType<typeof createWorld>, key: string, ms = 500) => {
  const code = /^\d$/.test(key)
    ? `Digit${key}`
    : key === '\\'
      ? 'Backslash'
      : key.length === 1
        ? `Key${key.toUpperCase()}`
        : key
  await flush(async () => {
    const target = document.activeElement ?? document.body
    target.dispatchEvent(new KeyboardEvent('keydown', { key, code, bubbles: true }))
    target.dispatchEvent(new KeyboardEvent('keyup', { key, code, bubbles: true }))
  })
  await world.advance(ms)
}

export type Tab = Awaited<ReturnType<typeof openSeat>>

/** basalt-ui's PanelRail's icon strip and its open panel are found by their slots (e2e/TESTIDS.md, The panel rail). */
export const STRIP = '[data-slot="panel-rail-strip"]'

const inSeat = (seat: Tab, selector: string): HTMLElement => {
  const element = seat.container.querySelector<HTMLElement>(selector)
  if (element === null) throw new Error(`no element ${selector} in the seat`)
  return element
}

/** The rail's button of a panel, which stands from 700 px of room width. */
export const railButton = (seat: Tab, panel: string) =>
  inSeat(seat, `${STRIP} button[data-panel="${panel}"]`)

/** The rail's open panel. */
export const railPanel = (seat: Tab) => inSeat(seat, '[data-slot="panel-rail-panel"]')

/** Opens a panel with its icon on the rail. */
export const railTo = (seat: Tab, panel: string) => seat.click(railButton(seat, panel))

export const table = async (
  names: readonly string[],
  block: number,
  room: Parameters<typeof createWorld>[0] = {},
) => {
  const world = createWorld(room)
  const seats: Tab[] = []
  for (const [index, name] of names.entries())
    seats.push(
      await openSeat(world, {
        path: `/room/${ADDRESS}`,
        ip: `198.18.${block}.${index + 1}`,
        profile: name,
      }),
    )
  const close = async () => {
    for (const seat of seats) await seat.unmount()
  }
  return { world, seats, close }
}

export const cardOf = (seat: Tab, label: string) =>
  seat.allById('card').find((element) => element.dataset['card'] === label)!

export const pressed = (seat: Tab) =>
  seat
    .allById('card')
    .filter((element) => element.getAttribute('aria-pressed') === 'true')
    .map((element) => element.dataset['card'])

export const stateOf = (seat: Tab) => seat.byId('round').dataset['state']

/** The room's settings sit in the rail's Settings panel: opened, changed, and the People panel back. */
export const inSettings = async (
  _world: ReturnType<typeof createWorld>,
  seat: Tab,
  change: () => Promise<void>,
) => {
  await seat.click(seat.byId('open-settings'))
  await unfoldSettings(seat)
  await change()
  await railTo(seat, 'people')
}

/** The element with this id in the document: the settings sheet renders outside the seat's container. */
export const shown = (id: string): HTMLElement => {
  const element = found(id)
  if (element === null) throw new Error(`no element ${id} in the document`)
  return element
}

export const seatedPair = async (block: number) => {
  const world = createWorld()
  const open = (name: string, host: number) =>
    openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: `198.18.${block}.${host}`,
      profile: name,
      panel: 'topics',
    })
  const ann = await open('Ann', 1)
  const ben = await open('Ben', 2)
  return { world, ann, ben, open }
}

export type Pair = Awaited<ReturnType<typeof seatedPair>>['ann']

export const voteAs = (seat: Pair, label: string) =>
  seat.click(seat.allById('card').find((card) => card.dataset['card'] === label)!)

export const names = (seat: Tab) => seat.allById('topic-name').map((name) => name.textContent)

export const add = async (seat: Tab, text: string) => {
  await seat.type(seat.byId('topic-paste'), text)
  await seat.submit(seat.byId('topic-paste'))
}

export const key = async (
  seat: Tab,
  element: Element,
  name: string,
  init: KeyboardEventInit = {},
) => {
  await flush(async () => {
    element.dispatchEvent(
      new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...init }),
    )
  })
  await seat.click(document.body)
}

export const reply = (status: number, body: unknown) => ({ status, json: async () => body })

/** A tab's visibility, told as main.tsx tells it: `onHidden` calls its listener at once in a tab that is hidden already. */
export const tabVisibility = (start: 'visible' | 'hidden') => {
  let state = start
  const listeners = { visible: new Set<() => void>(), hidden: new Set<() => void>() }
  const on = (kind: 'visible' | 'hidden') => (listener: () => void) => {
    if (kind === 'hidden' && state === 'hidden') listener()
    listeners[kind].add(listener)
    return () => void listeners[kind].delete(listener)
  }
  return {
    signals: {
      onOnline: () => () => {},
      onOffline: () => () => {},
      onVisible: on('visible'),
      onHidden: on('hidden'),
    },
    turn: async (next: 'visible' | 'hidden') => {
      state = next
      await flush(async () => {
        for (const listener of listeners[next]) listener()
      })
    },
  }
}

export const within = (element: HTMLElement, id: string) =>
  element.querySelector<HTMLElement>(`[data-testid="${id}"]`)!

/** A phone beside a laptop: the phone is the seat a test of the phone's sheet reads. */
export const phoneBeside = async (
  block: number,
  query = '',
  seat: Partial<Pick<Parameters<typeof openSeat>[1], 'width' | 'height' | 'screen'>> = {},
) => {
  const world = createWorld()
  const path = `/room/${ADDRESS}`
  const phone = await openSeat(world, {
    path: `${path}${query}`,
    ip: `198.51.100.${block}`,
    profile: 'Ann',
    width: 360,
    ...seat,
  })
  const ben = await openSeat(world, { path, ip: `198.51.100.${block + 1}`, profile: 'Ben' })
  const close = async () => {
    await phone.unmount()
    await ben.unmount()
  }
  return { world, phone, ben, close }
}

/** The points the open Room sheet was given, the one it opened at and the segment that is selected in it. */
export const sheetShown = () => ({
  rests: found('panel-sheet')?.dataset['rests'],
  opens: found('panel-sheet')?.dataset['opens'],
  segment: document.querySelector<HTMLElement>(
    '[data-testid="sheet-segment"][aria-selected="true"]',
  )?.dataset['segment'],
})
