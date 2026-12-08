import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act as flush } from 'react'
import { registerDom, unregisterDom } from '../../../test/dom.ts'
import type { Tab } from '../../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { found, press, table, stateOf, inSettings } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

describe('the keys that are commands (docs/v9/UX.md, Flows, A round)', () => {
  test('Escape cancels the countdown, but not where the settings or the palette take it', async () => {
    const { world, seats, close } = await table(['Ann'], 9)
    const [ann] = seats as [Tab]
    await inSettings(world, ann, async () => {
      await ann.click(found('auto-reveal')!)
      await ann.choose(found('setting-countdown')!, '10')
    })
    await press(world, '5')
    expect(ann.maybeById('countdown') === null).toBe(false)

    // Escape in the rail's Settings panel gives the table the focus and leaves the countdown alone.
    await ann.click(ann.byId('open-settings'))
    await flush(async () => found('auto-reveal')!.focus())
    await press(world, 'Escape', 100)
    expect(document.activeElement).toBe(ann.byId('table'))
    expect(ann.maybeById('countdown') === null).toBe(false)

    await ann.click(ann.byId('room-menu'))
    await ann.click(found('open-palette')!)
    await press(world, 'Escape', 100)
    expect(ann.maybeById('countdown') === null).toBe(false)

    ;(document.activeElement as HTMLElement | null)?.blur()
    await press(world, 'Escape')
    expect(ann.maybeById('countdown')).toBeNull()
    expect(stateOf(ann)).toBe('voting')
    await close()
  })
})
