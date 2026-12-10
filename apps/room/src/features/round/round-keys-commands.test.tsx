import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act as flush } from 'react'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import type { Tab } from '../../../test/helpers.ts'
import { unfoldSettings } from '../../../test/unfold.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { found, press, table, stateOf, inSettings, pressed } =
  await import('../../../test/helpers.ts')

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
    await unfoldSettings(ann)
    await flush(async () => found('auto-reveal')!.focus())
    await press(world, 'Escape', 100)
    expect(document.activeElement).toBe(ann.byId('table'))
    expect(ann.maybeById('countdown') === null).toBe(false)

    await ann.click(ann.byId('help'))
    await ann.click(found('help-shortcuts')!)
    await press(world, 'Escape', 100)
    expect(ann.maybeById('countdown') === null).toBe(false)

    ;(document.activeElement as HTMLElement | null)?.blur()
    await press(world, 'Escape')
    expect(ann.maybeById('countdown')).toBeNull()
    expect(stateOf(ann)).toBe('voting')
    await close()
  })

  test("Mod+K lists the commands and ? the keys, in the person's language", async () => {
    const { world, seats, close } = await table(['Ann'], 10)
    const [ann] = seats as [Tab]
    const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')
    const chord = async (name: string, init: KeyboardEventInit) => {
      await flush(async () => {
        const target = document.activeElement ?? document.body
        target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, ...init }))
        target.dispatchEvent(new KeyboardEvent('keyup', { key: name, bubbles: true, ...init }))
      })
      await world.advance(500)
    }
    const lists = async (labels: readonly string[]) => {
      for (const [name, init] of [
        ['k', { code: 'KeyK', ctrlKey: true }],
        ['?', { code: 'Slash', shiftKey: true }],
      ] as const) {
        await chord(name, init)
        for (const label of labels) expect(dialog()?.textContent).toContain(label)
        await press(world, 'Escape')
        expect(dialog()).toBeNull()
      }
    }
    await lists(['Reset the round', 'Reveal cards', 'Edit the topic'])
    await inSettings(world, ann, () => ann.choose(found('language')!, 'de'))
    await lists(['Runde zurücksetzen', 'Karten aufdecken', 'Thema bearbeiten'])
    await close()
  })

  test("a spectator's keys vote nothing", async () => {
    const { world, seats, close } = await table(['Ann'], 7)
    const [ann] = seats as [Tab]
    await ann.click(ann.byId('role-toggle'))
    for (const key of ['5', '1', 'q', 'c']) await press(world, key, 1_000)
    expect(ann.maybeById('notice')).toBeNull()
    await ann.click(ann.byId('role-toggle'))
    expect(pressed(ann)).toEqual([])
    await close()
  })

  test('R resets the round while voting and starts a vote again after the reveal', async () => {
    const { world, seats, close } = await table(['Ann'], 8)
    const [ann] = seats as [Tab]
    await press(world, 'q')
    await press(world, 'r')
    expect(pressed(ann)).toEqual([])
    expect(stateOf(ann)).toBe('voting')
    // An abstention decides nothing, so the topic is open for another vote.
    await press(world, 'q')
    await press(world, 'Enter')
    expect(stateOf(ann)).toBe('revealed')
    await press(world, 'r')
    expect(stateOf(ann)).toBe('voting')
    expect(pressed(ann)).toEqual([])
    // A unanimous estimate decides the topic: there is nothing to reset.
    await press(world, '5')
    await press(world, 'Enter')
    await press(world, 'r')
    expect(stateOf(ann)).toBe('revealed')
    expect(ann.maybeById('notice')).toBeNull()
    await close()
  })
})
