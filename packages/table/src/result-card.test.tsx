/**
 * The result card's clicks on a DOM: beside the table a row opens nothing and a button widens the card, under it the
 * row keeps its sheet. A file of its own: a registered DOM slows every server render of table.test.tsx.
 */
import { registerDom, unregisterDom } from '../test/dom.ts'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { playScript } from '@fpp/room-core/sim'
import { MESSAGES } from '../test/messages.ts'
import type { TableSize } from './contract.ts'
import { CONTAINERS, SCENARIOS } from './scenarios.ts'
import { PokerTable } from './table.tsx'

beforeAll(registerDom)
afterAll(unregisterDom)

const { view, now } = playScript(SCENARIOS.find((one) => one.id === '9-split-reveal')!.script).at(
  -1,
)!
const [phone, laptop] = CONTAINERS

async function mount(size: TableSize) {
  const host = document.body.appendChild(document.createElement('div'))
  const root = createRoot(host)
  await act(async () => {
    root.render(
      <PokerTable
        view={view}
        now={now}
        size={size}
        preferences={{ calm: false, reducedMotion: true, sound: false, theme: 'light' }}
        messages={MESSAGES}
        onIntent={() => undefined}
        effects={[]}
      />,
    )
  })
  // The result card is lazy: wait for its parts, then for the render they allow.
  await act(async () => {
    await Promise.all([import('./panel.tsx'), import('./voters.tsx')])
  })
  const unmount = async () => {
    await act(async () => root.unmount())
    host.remove()
  }
  return { host, unmount }
}

const click = (element: Element) => act(async () => (element as HTMLElement).click())
const dialogs = () => document.querySelectorAll('[role="dialog"]').length
const named = (host: Element, name: string) => host.querySelector(`button[aria-label="${name}"]`)
const { expand, collapse } = MESSAGES.result!

describe('beside the table', () => {
  test('a click on a row opens no dialog', async () => {
    const { host, unmount } = await mount(laptop)
    await click(host.querySelector('tbody tr td')!)
    expect(dialogs()).toBe(0)
    await unmount()
  })

  test('the card has a button that expands it and collapses it again', async () => {
    const { host, unmount } = await mount(laptop)
    expect(named(host, expand!)!.getAttribute('aria-pressed')).toBe('false')
    await click(named(host, expand!)!)
    expect(named(host, collapse!)!.getAttribute('aria-pressed')).toBe('true')
    await click(named(host, collapse!)!)
    expect(named(host, expand!)!.getAttribute('aria-pressed')).toBe('false')
    await unmount()
  })
})

describe('under the table', () => {
  test('a click on a row still opens the row’s sheet', async () => {
    const { host, unmount } = await mount(phone)
    await click(host.querySelector('tbody tr td')!)
    expect(dialogs()).toBe(1)
    await unmount()
  })

  test('the row’s sheet is titled with the card and its tally, and holds words only', async () => {
    const { host, unmount } = await mount(phone)
    const cell = host.querySelector('tbody tr td')!
    // The card's cell reads as the card and its tally, "1 × 2, lowest".
    const reads = cell.textContent!
    expect(reads).toContain('×')
    await click(cell)
    const dialog = document.querySelector('[role="dialog"]')!
    const title = document.getElementById(dialog.getAttribute('aria-labelledby')!)!
    expect(title.textContent).toBe(reads)
    expect(dialog.textContent).not.toContain('[object Object]')
    await unmount()
  })

  test('the card has no expand button', async () => {
    const { host, unmount } = await mount(phone)
    expect(named(host, expand!)).toBeNull()
    await unmount()
  })
})
