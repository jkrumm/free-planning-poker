import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '../../../test/dom.ts'
import type { Tab } from '../../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { act: flush } = await import('react')
const { found, press, table, inSettings } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

describe('the keys that are commands (docs/v9/UX.md, Flows, A round)', () => {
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
})
