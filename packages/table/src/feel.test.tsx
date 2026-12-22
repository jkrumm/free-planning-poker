/**
 * The table's game feel on a DOM: which sample plays, when the phone ticks, what calm mode suppresses and that a
 * remount repeats nothing. Web Audio, vibration and the confetti library are stand-ins; what moves in a browser is
 * held by the arena's scorecard (e2e/arena).
 */
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, jest, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { playScript } from '@fpp/room-core/sim'
import { SPECIAL_CARDS, type Card, type View } from '@fpp/room-core/types'
import { MESSAGES } from '../test/messages.ts'
import { confettiSource } from './celebration.tsx'
import type { Preferences, TableEffect } from './contract.ts'
import { CELEBRATE_AT } from './motion.ts'
import { SCENARIOS } from './scenarios.ts'
import { resetSound } from './sounds.ts'
import { PokerTable } from './table.tsx'

const bursts: unknown[] = []
const library = confettiSource.load
confettiSource.load = (() =>
  Promise.resolve({
    default: {
      create: () => Object.assign((options: unknown) => bursts.push(options), { reset: () => {} }),
    },
  })) as unknown as typeof library

beforeAll(registerDom)

afterAll(async () => {
  confettiSource.load = library
  await unregisterDom()
})

/** Every sample started, by name, and how many contexts were made. */
const played: string[] = []
/** The playback rate of each started sample, in the order of `played`. */
const rates: number[] = []
/** The gain each started sample passes through, 1 where it goes to the speakers directly. */
const levels: number[] = []
let contexts = 0
const made: FakeAudio[] = []
class FakeAudio {
  state = 'running'
  currentTime = 0
  destination = {}
  constructor() {
    contexts += 1
    made.push(this)
  }
  resume = () => Promise.resolve()
  decodeAudioData = (bytes: ArrayBuffer) =>
    Promise.resolve({ name: new TextDecoder().decode(bytes) })
  createGain() {
    return { gain: { value: 1 }, connect: () => {} }
  }
  createBufferSource() {
    let level = 1
    const source = {
      buffer: null as { name: string } | null,
      playbackRate: { value: 1 },
      connect: (to: { gain?: { value: number } }) => {
        level = to.gain?.value ?? 1
      },
      start: () => {
        levels.push(level)
        rates.push(source.playbackRate.value)
        played.push(source.buffer!.name)
      },
    }
    return source
  }
}

const buzzes: unknown[] = []
const confettiShown = () => document.querySelectorAll('[data-confetti]').length
const frames = (id: string) => playScript(SCENARIOS.find((one) => one.id === id)!.script)
const unanimous = frames('5-unanimous-reveal')
const revealAt = SCENARIOS.find((one) => one.id === '5-unanimous-reveal')!.reveal!
const voting = unanimous[revealAt - 1]!.view
const agreed = unanimous[revealAt]!.view

const DEFAULTS: Preferences = { calm: false, reducedMotion: false, sound: false, theme: 'light' }
const SOUND: Preferences = { ...DEFAULTS, sound: true }

let root: Root
let host: HTMLElement

function show(
  view: View,
  preferences: Preferences,
  effects: readonly TableEffect[] = [],
  quietUntil?: number,
  part?: 'felt' | 'dock',
) {
  return act(async () => {
    root.render(
      <PokerTable
        view={view}
        now={0}
        size={{ width: 1280, height: 800 }}
        preferences={preferences}
        messages={MESSAGES}
        onIntent={() => undefined}
        effects={effects}
        {...(quietUntil === undefined ? {} : { quietUntil })}
        {...(part === undefined ? {} : { part })}
      />,
    )
  })
}

const touch = () => act(async () => void window.dispatchEvent(new Event('click')))
/** Every promise a cue started has settled: a sample is fetched, read, decoded and started. */
const settle = () =>
  act(async () => {
    for (let turn = 0; turn < 20; turn += 1) await Promise.resolve()
    await new Promise<void>((done) => setImmediate(done))
  })
/** Past the moment the confetti starts, on the test's clock. */
const burstTime = () =>
  act(async () => {
    jest.advanceTimersByTime(CELEBRATE_AT + 100)
    for (let turn = 0; turn < 5; turn += 1) await Promise.resolve()
  })
const mount = () => {
  host = document.body.appendChild(document.createElement('div'))
  root = createRoot(host)
}
const unmount = () => {
  act(() => root.unmount())
  host.remove()
}

/** The view with the viewer's own card taken out of the round. */
const without = (view: View): View => ({
  ...view,
  activity: {
    ...view.activity,
    rounds: view.activity.rounds.map((round) => ({
      ...round,
      votes: round.votes.filter((vote) => vote.seat !== view.self),
    })),
  },
})

beforeEach(() => {
  played.length = 0
  rates.length = 0
  levels.length = 0
  made.length = 0
  buzzes.length = 0
  bursts.length = 0
  contexts = 0
  resetSound()
  // The sample's bytes are its name, so a started source says which file it holds.
  globalThis.fetch = ((url: string) =>
    Promise.resolve(new Response(url.split('/').at(-1)!.replace('.wav', '')))) as typeof fetch
  Object.assign(globalThis, { AudioContext: FakeAudio })
  Object.assign(navigator, { vibrate: (ms: unknown) => buzzes.push(ms) > 0 })
  mount()
})
afterEach(unmount)

describe('the sweep after a reveal', () => {
  const nextFrames = frames('5-second-vote')
  const nextReveal = SCENARIOS.find((one) => one.id === '5-second-vote')!.reveal!
  const next = nextFrames[nextReveal + 1]!.view

  for (const [name, cardFor] of [
    ['consensus', (card: Card, _index: number) => card],
    [
      'split',
      (card: Card, index: number) =>
        index === 0 ? agreed.activity.rounds[0]!.deck.cards[0]! : card,
    ],
    ['special', (_card: Card, _index: number) => SPECIAL_CARDS[0]!],
    ['mixed', (card: Card, index: number) => (index === 0 ? SPECIAL_CARDS[0]! : card)],
  ] as const) {
    test(`${name} cards return from where they were revealed`, async () => {
      const view: View = {
        ...agreed,
        activity: {
          ...agreed.activity,
          rounds: agreed.activity.rounds.map((round) => ({
            ...round,
            votes: round.votes.map((vote, index) => ({
              ...vote,
              card: vote.card === null ? null : cardFor(vote.card, index),
            })),
          })),
        },
      }
      await show(view, DEFAULTS)
      const positions = new Map(
        [...host.querySelectorAll<HTMLElement>('[data-card-of]')].map((card) => [
          card.getAttribute('data-card-of'),
          [card.style.getPropertyValue('--x'), card.style.getPropertyValue('--y')],
        ]),
      )
      expect(positions.size).toBeGreaterThan(1)
      await show(next, DEFAULTS)
      const swept = [...host.querySelectorAll<HTMLElement>('li[data-seat] > span[style*="--wx"]')]
      expect(swept).toHaveLength(positions.size)
      for (const card of swept) {
        const seat = card.closest('[data-seat]')?.getAttribute('data-seat') ?? null
        expect([card.style.getPropertyValue('--x'), card.style.getPropertyValue('--y')]).toEqual(
          positions.get(seat)!,
        )
      }
    })
  }
})

describe('sound', () => {
  test('default preferences make no AudioContext', async () => {
    await show(voting, DEFAULTS)
    await touch()
    await show(agreed, DEFAULTS)
    await settle()
    expect(contexts).toBe(0)
    expect(played).toEqual([])
  })

  test('with sound on, a consensus plays the consensus sample once', async () => {
    await show(voting, SOUND)
    await touch()
    await show(agreed, SOUND)
    await show(agreed, SOUND)
    await settle()
    expect(played.toSorted()).toEqual(['consensus', 'reveal'])
  })

  test('a decision plays its own low sample once and fires no confetti; the one of a consensus plays none', async () => {
    const settled = frames('9-settled')
    const [before, after] = [settled.at(-2)!.view, settled.at(-1)!.view]
    await show(before, SOUND)
    await touch()
    await show(after, SOUND)
    await show(after, SOUND)
    await settle()
    expect(played).toEqual(['decided'])
    expect(confettiShown()).toBe(0)
    const again = frames('5-unanimous-reveal')
    expect(again.at(-1)!.view.topics.some((topic) => topic.final !== null)).toBe(true)
  })

  test('the own card landing, a newcomer and a poke each have their sample', async () => {
    const others = { ...voting, seats: voting.seats.slice(0, -1) }
    await show(without(others), SOUND)
    await touch()
    await show(voting, SOUND, [
      { id: 'p1', kind: 'poke', from: voting.seats[1]!.index, to: voting.self, emoji: '👉', at: 0 },
    ])
    await settle()
    // The own card is also the last one missing here.
    expect(played.toSorted()).toEqual(['joined', 'placed', 'poke', 'ready'])
  })

  test('nobody is heard before the first tap, and after it the context runs and the join sounds', async () => {
    const others = { ...voting, seats: voting.seats.slice(0, -1) }
    await show(voting, SOUND)
    await show(others, SOUND)
    await settle()
    expect(contexts).toBe(0)
    expect(played).toEqual([])
    await touch()
    expect(contexts).toBe(1)
    expect(made.at(-1)?.state).toBe('running')
    await show(voting, SOUND)
    await settle()
    expect(played).toEqual(['joined'])
  })

  test('every sample plays at half its recorded level', async () => {
    await show(voting, SOUND)
    await touch()
    await show(agreed, SOUND)
    await settle()
    expect(levels).toEqual([0.5, 0.5])
  })

  test('somebody leaving plays the joined sample lower, so a leave is told from a join', async () => {
    const others = { ...voting, seats: voting.seats.slice(0, -1) }
    await show(voting, SOUND)
    await touch()
    await show(others, SOUND)
    await settle()
    expect(played).toEqual(['joined'])
    expect(rates).toHaveLength(1)
    expect(rates[0]!).toBeLessThan(1)
    await show(voting, SOUND)
    await settle()
    expect(played).toEqual(['joined', 'joined'])
    expect(rates[1]).toBe(1)
  })

  test("another seat's poke is neither drawn nor heard", async () => {
    await show(voting, SOUND)
    await touch()
    const other = voting.seats[1]!.index
    await show(voting, SOUND, [
      { id: 'p1', kind: 'poke', from: other, to: other, emoji: '👉', at: 0 },
    ])
    await settle()
    expect(played).toEqual([])
    expect(host.textContent).not.toContain('👉')
  })
})

describe('the cues of a vote', () => {
  const seats = [
    voting.self,
    ...voting.seats.map((seat) => seat.index).filter((index) => index !== voting.self),
  ]
  /** Everyone active, with only the cards of the first `count` of these seats in, one's own first. */
  const cardsIn = (count: number): View => ({
    ...voting,
    seats: voting.seats.map((seat) => ({ ...seat, presence: 'active' })),
    activity: {
      ...voting.activity,
      rounds: voting.activity.rounds.map((round) => ({
        ...round,
        votes: seats.slice(0, count).map((seat) => ({ seat, card: round.deck.cards[0]! })),
      })),
    },
  })
  const all = seats.length
  /** Moves the audio clock, which the fold of a burst counts on. */
  const later = (seconds: number) => {
    made.at(-1)!.currentTime += seconds
  }
  const hear = async (count: number, preferences = SOUND, quietUntil?: number) => {
    await show(cardsIn(count), preferences, [], quietUntil)
    await settle()
  }

  test("another seat's vote plays the quiet cue once per burst", async () => {
    await hear(1)
    await touch()
    await hear(2)
    later(0.5)
    await hear(3)
    expect(played).toEqual(['voted'])
    later(0.6)
    await hear(4)
    expect(played).toEqual(['voted', 'voted'])
  })

  test('the last missing vote plays the ready cue, once per round', async () => {
    await hear(all - 1)
    await touch()
    await hear(all)
    expect(played).toEqual(['ready'])
    later(2)
    await hear(all - 1)
    await hear(all)
    expect(played).toEqual(['ready', 'voted'])
  })

  test('neither with sound off, in calm mode or in the quiet time after the welcome', async () => {
    for (const [preferences, quietUntil] of [
      [DEFAULTS, undefined],
      [{ ...SOUND, calm: true }, undefined],
      [SOUND, 5_000],
    ] as const) {
      unmount()
      mount()
      await hear(all - 2, preferences, quietUntil)
      await touch()
      await hear(all - 1, preferences, quietUntil)
      await hear(all, preferences, quietUntil)
    }
    expect(played).toEqual([])
  })

  test('both are recorded quieter than the own card', () => {
    const peak = (name: string) => {
      const bytes = readFileSync(new URL(`./sounds/${name}.wav`, import.meta.url))
      let highest = 0
      for (let at = 44; at < bytes.length; at += 2)
        highest = Math.max(highest, Math.abs(bytes.readInt16LE(at)))
      return highest
    }
    expect(peak('voted')).toBeLessThan(peak('placed') / 2)
    expect(peak('ready')).toBeLessThan(peak('placed'))
    expect(peak('decided')).toBeLessThan(peak('consensus'))
  })
})

describe('haptics', () => {
  test('the own card landing ticks once, 10 ms', async () => {
    const on = { ...DEFAULTS, haptics: true }
    await show(without(voting), on)
    await show(voting, on)
    await show(voting, on)
    expect(buzzes).toEqual([10])
  })

  test('no tick with haptics off, or in calm mode', async () => {
    await show(without(voting), DEFAULTS)
    await show(voting, DEFAULTS)
    const calm = { ...DEFAULTS, haptics: true, calm: true }
    await show(without(voting), calm)
    await show(voting, calm)
    expect(buzzes).toEqual([])
  })
})

describe('the celebration, reactions and calm mode', () => {
  const thrown = (view: View): TableEffect[] => [
    { id: 'r1', kind: 'reaction', from: view.seats[1]!.index, to: view.self, emoji: '🔥', at: 0 },
  ]
  const stickers = () => host.querySelector('[class*="fx"]')?.textContent ?? ''

  beforeEach(() => void jest.useFakeTimers())
  afterEach(() => void jest.useRealTimers())

  test('a watched consensus fires confetti once, and a remount does not', async () => {
    await show(voting, DEFAULTS)
    await show(agreed, DEFAULTS)
    expect(confettiShown()).toBe(1)
    await burstTime()
    expect(bursts).toHaveLength(1)
    unmount()
    mount()
    await show(agreed, DEFAULTS)
    await burstTime()
    expect(confettiShown()).toBe(0)
    expect(bursts).toHaveLength(1)
  })

  test('a view swapped in before quietUntil plays no sample and no confetti', async () => {
    await show(voting, SOUND)
    await touch()
    await show(agreed, SOUND, [], 5_000)
    await burstTime()
    await settle()
    expect(played).toEqual([])
    expect(confettiShown()).toBe(0)
    expect(bursts).toEqual([])
    // Nothing is made up for once the quiet is over.
    await show(agreed, SOUND)
    await settle()
    expect(played).toEqual([])
  })

  test('calm mode suppresses confetti, sound and reactions', async () => {
    const calm = { ...SOUND, calm: true }
    await show(voting, calm)
    await touch()
    await show(agreed, calm, thrown(voting))
    await burstTime()
    expect(contexts).toBe(0)
    expect(bursts).toEqual([])
    expect(confettiShown()).toBe(0)
    expect(host.textContent).not.toContain('🔥')
    // Switching calm off afterwards brings no late celebration.
    await show(agreed, DEFAULTS)
    expect(confettiShown()).toBe(0)
  })

  test('a room with reactions switched off offers and draws none', async () => {
    const off: View = {
      ...voting,
      room: { ...voting.room, settings: { ...voting.room.settings, reactions: false } },
    }
    await show(off, DEFAULTS, thrown(off))
    expect(host.textContent).not.toContain('🔥')
    expect(host.textContent).not.toContain('👍')
    await show(voting, DEFAULTS, thrown(voting))
    expect(stickers() + host.textContent).toContain('🔥')
  })

  test('the dock part of a split table plays and celebrates nothing: the felt does', async () => {
    await show(voting, SOUND, [], undefined, 'dock')
    await touch()
    await show(agreed, SOUND, [], undefined, 'dock')
    await settle()
    await burstTime()
    expect(played).toEqual([])
    expect(confettiShown()).toBe(0)
  })
})
