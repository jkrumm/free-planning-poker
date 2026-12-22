/**
 * A round's moments in the parts the room mounts (`felt`, `card`): the arena plays the whole table, so what a part
 * leaves out shows here alone. Which roles the card's sheet reads, which node carries the own card and when each part
 * arrives; what it looks like in a browser is held by the arena's scorecard and the polish suite.
 */
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { playScript } from '@fpp/room-core/sim'
import type { View } from '@fpp/room-core/types'
import { MESSAGES } from '../test/messages.ts'
import type { Preferences, TablePart } from './contract.ts'
import { SCENARIOS } from './scenarios.ts'
import { PokerTable } from './table.tsx'

beforeAll(registerDom)
afterAll(unregisterDom)

const MOVING: Preferences = { calm: false, reducedMotion: false, sound: false, theme: 'light' }

/** The view just before a scenario's cards turn, and just after. */
const turnOf = (id: string) => {
  const scenario = SCENARIOS.find((one) => one.id === id)!
  const frames = playScript(scenario.script)
  return { voting: frames[scenario.reveal! - 1]!.view, revealed: frames[scenario.reveal!]!.view }
}

let host: HTMLElement
let root: Root
beforeEach(() => {
  host = document.body.appendChild(document.createElement('div'))
  root = createRoot(host)
})
afterEach(async () => {
  await act(async () => root.unmount())
  host.remove()
})

async function show(view: View, part: TablePart, preferences = MOVING) {
  await act(async () => {
    root.render(
      <PokerTable
        view={view}
        now={0}
        size={{ width: 900, height: 620 }}
        part={part}
        docked
        preferences={preferences}
        messages={MESSAGES}
        onIntent={() => undefined}
        effects={[]}
      />,
    )
  })
  // The result card is lazy: wait for its parts, then for the render they allow.
  if (part === 'card')
    await act(async () => {
      await Promise.all([import('./panel.tsx'), import('./voters.tsx')])
    })
}

describe('the result card beside a felt', () => {
  test('sets every motion role its sheet reads, so nothing of it stands at once in a reveal', async () => {
    const { voting, revealed } = turnOf('9-split-reveal')
    await show(voting, 'card')
    await show(revealed, 'card')
    const sheet = readFileSync(join(import.meta.dir, 'panel.module.css'), 'utf8')
    const read = [...new Set([...sheet.matchAll(/var\((--m-[a-z]+)\)/g)].map(([, name]) => name!))]
    expect(read.length).toBeGreaterThan(0)
    const box = host.querySelector<HTMLElement>('[class*="beside"]')!
    expect(read.filter((name) => box.style.getPropertyValue(name) === '')).toEqual([])
  })

  test('its chart waits for the first card of the last value to show its face', async () => {
    const { voting, revealed } = turnOf('9-split-reveal')
    await show(voting, 'card')
    await show(revealed, 'card')
    const beats = (delay: string) => Number(/\* ([\d.]+)\)/.exec(delay)?.[1] ?? 0) * 30
    const chart = beats(
      host.querySelector<HTMLElement>('[class*="chartIn"]')!.style.getPropertyValue('--d'),
    )
    const seen = new Map<string, number>()
    await act(async () => root.unmount())
    root = createRoot(host)
    await show(voting, 'felt')
    await show(revealed, 'felt')
    for (const card of host.querySelectorAll<HTMLElement>('[data-card-of]')) {
      const label = card.dataset['card']!
      const face = beats(card.style.getPropertyValue('--d')) + 260
      seen.set(label, Math.min(seen.get(label) ?? Infinity, face))
    }
    expect(seen.size).toBeGreaterThan(2)
    expect(chart).toBeGreaterThanOrEqual(Math.max(...seen.values()) - 1)
    expect(chart).toBeLessThanOrEqual(700)
  })
})

describe('a decision on the felt', () => {
  const frames = playScript(SCENARIOS.find((one) => one.id === '9-settled')!.script)
  const [split, settled] = [frames.at(-2)!.view, frames.at(-1)!.view]
  const card = () => host.querySelector<HTMLElement>('[data-testid="decided-card"]')
  const verdict = () => host.querySelector('[data-testid="final-value-result"]')!.closest('p')!

  test('lands the chosen card in the middle over the one word, and takes the average away', async () => {
    await show(split, 'felt')
    expect(card()).toBeNull()
    expect(host.textContent).toContain('Average')
    await show(settled, 'felt')
    expect(card()!.className).toContain('landing')
    expect(card()!.querySelector('[data-label]')!.getAttribute('data-label')).toBe('8')
    expect(host.textContent).not.toContain('Average')
    // The word a person sees; the whole sentence is a reader's.
    const [spoken, word] = [...verdict().children]
    expect(spoken!.className).toContain('unseen')
    expect(spoken!.textContent).toBe('Decided: 8')
    expect(word!.textContent).toBe('Decided')
    // The votes stay where they were played.
    expect(host.querySelectorAll('[data-card-of]')).toHaveLength(
      split.activity.rounds.find((round) => round.id === split.activity.current)!.votes.length,
    )
  })

  test('stands at once for who comes later, with reduced motion and in calm mode', async () => {
    await show(settled, 'felt')
    expect(card()!.className).not.toContain('landing')
    await act(async () => root.unmount())
    root = createRoot(host)
    const still = { ...MOVING, reducedMotion: true }
    await show(split, 'felt', still)
    await show(settled, 'felt', still)
    expect(card()!.className).not.toContain('landing')
  })

  test('is not drawn over the stack of a consensus, which is the same picture', async () => {
    const { revealed } = turnOf('5-unanimous-reveal')
    await show(revealed, 'felt')
    expect(card()).toBeNull()
  })
})

describe('a seat somebody takes', () => {
  const all = playScript(SCENARIOS.find((one) => one.id === '9-settled')!.script)[0]!.view
  const late = all.seats.findLast(
    (seat) => seat.role === 'player' && seat.index !== all.self,
  )!.index
  const without = { ...all, seats: all.seats.filter((seat) => seat.index !== late) }
  const seat = (index: number) => host.querySelector<HTMLElement>(`[data-seat="${index}"]`)!

  test('rises from the rail while the others glide to their new places', async () => {
    await show(without, 'felt')
    expect(seat(all.self!).className).not.toContain('glides')
    await show(all, 'felt')
    expect(seat(late).className).toContain('seated')
    expect(seat(all.self!).className).not.toContain('seated')
    expect(seat(all.self!).className).toContain('glides')
    await show(without, 'felt')
    expect(seat(all.self!).className).toContain('glides')
  })

  test('stands at once for who comes later, and with reduced motion', async () => {
    await show(all, 'felt')
    expect(seat(late).className).not.toContain('seated')
    const still = { ...MOVING, reducedMotion: true }
    await show(without, 'felt', still)
    await show(all, 'felt', still)
    expect(seat(late).className).not.toContain('seated')
  })
})

describe('the own card on the felt', () => {
  const own = (view: View) =>
    host.querySelector<HTMLElement>(`li[data-seat="${view.self}"] > figure`)

  for (const id of ['5-unanimous-reveal', '9-split-reveal'])
    test(`is one element face down and face up, so it glides from its spot (${id})`, async () => {
      const { voting, revealed } = turnOf(id)
      await show(voting, 'felt')
      const before = own(voting)
      expect(before).not.toBeNull()
      expect(before!.querySelector('button')!.getAttribute('aria-label')).toBe(MESSAGES.clear)
      await show(revealed, 'felt')
      expect(own(revealed)).toBe(before)
      expect(before!.dataset['card']).toBeDefined()
      expect(before!.querySelector('button')).toBeNull()
    })
})
