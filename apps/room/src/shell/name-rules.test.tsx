import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import { unfoldSettings } from '../../test/unfold.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../test/harness.tsx')
const { anywhere } = await import('../../test/helpers.ts')
type World = ReturnType<typeof createWorld>

beforeAll(registerDom)
afterAll(unregisterDom)

const BIDI = 'Ann\u202Eevil'
const ZERO_WIDTH = 'Ann\u200Bevil'
const CONTROL = 'Ann\u0007'
const TOO_LONG = 'A'.repeat(25)

const rule = () => document.querySelector<HTMLElement>('[data-testid="name-rule"]')

/** Lets the room deliver until the seat list shows `names`: the first render follows the join, not the submit. Simulated time only, no sleep. */
const untilSeatNames = async (
  world: World,
  seat: { allById: (id: string) => HTMLElement[] },
  names: string[],
) => {
  for (let step = 0; step < 50; step++) {
    const shown = seat.allById('seat-name').map((name) => name.textContent)
    if (shown.join('|') === names.join('|')) return
    await world.advance(100)
  }
}

describe('names in the forms (docs/v9/evidence/room-verdict-2.md, Name rules)', () => {
  test.each([
    ['a bidirectional override', BIDI, 'characters'],
    ['a zero-width space', ZERO_WIDTH, 'characters'],
    ['a control character', CONTROL, 'characters'],
    ['more than 24 characters', TOO_LONG, 'long'],
  ])('the join form refuses a name with %s, says why and seats nobody', async (_, typed, state) => {
    const world = createWorld()
    const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '203.0.113.40' })
    expect(rule()).toBeNull()
    await ann.type(ann.byId('name-input'), typed)
    expect(rule()?.dataset['state']).toBe(state)
    expect(ann.byId('name-input').getAttribute('aria-invalid')).toBe('true')
    expect((ann.byId('join-room') as HTMLButtonElement).disabled).toBe(true)
    await ann.submit(ann.byId('join-room'))
    expect(ann.container.querySelector('[data-testid="name-input"]')).not.toBeNull()
    await ann.unmount()
  })

  test('the join form sends the name as the room keeps it, and a returning device sends the same one', async () => {
    const world = createWorld()
    const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '203.0.113.41' })
    await ann.type(ann.byId('name-input'), '  ann   lee ')
    expect(rule()).toBeNull()
    await ann.submit(ann.byId('join-room'))
    await untilSeatNames(world, ann, ['Ann lee'])
    expect(ann.byId('status').dataset['status']).toBe('live')
    expect(ann.allById('seat-name').map((name) => name.textContent)).toEqual(['Ann lee'])
    expect(ann.env.store.profile.get()?.name).toBe('Ann lee')
    await ann.unmount()
  })

  test('a rename in the people list is held to the rule: refused names send nothing, a good one is tidied', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.42',
      profile: 'Ann',
    })
    for (const typed of [BIDI, TOO_LONG]) {
      await ann.type(ann.byId('rename-input'), typed)
      expect(rule()).not.toBeNull()
      expect((ann.byId('rename') as HTMLButtonElement).disabled).toBe(true)
      await ann.submit(ann.byId('rename'))
      expect(ann.allById('seat-name').map((name) => name.textContent)).toEqual(['Ann'])
    }
    await ann.type(ann.byId('rename-input'), ' bo  lee ')
    expect(rule()).toBeNull()
    await ann.submit(ann.byId('rename'))
    expect(ann.allById('seat-name').map((name) => name.textContent)).toEqual(['Bo lee'])
    await ann.unmount()
  })

  test('the display name is held to the rule and keeps its case', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: '203.0.113.43',
      profile: 'Ann',
    })
    await ann.click(ann.byId('open-settings'))
    await unfoldSettings(ann)
    for (const typed of ['Sprint\u202E 1', 'S'.repeat(61)]) {
      await ann.type(anywhere('room-title'), typed)
      expect(rule()).not.toBeNull()
      expect((anywhere('room-title-save') as HTMLButtonElement).disabled).toBe(true)
      await ann.submit(anywhere('room-title-save'))
      expect(document.title).not.toBe(typed)
    }
    await ann.type(anywhere('room-title'), 'sprint   42')
    expect(rule()).toBeNull()
    await ann.submit(anywhere('room-title-save'))
    expect(document.title).toBe('sprint 42')
    await ann.unmount()
  })
})
