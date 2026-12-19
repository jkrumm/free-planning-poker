/**
 * What a person hears in the room app itself: the preference, the table's gesture listener and the cues of the room's
 * view reach one another (the table's own cases are packages/table/src/feel.test.tsx, with the view handed in).
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, jest, test } from 'bun:test'
import { act } from 'react'
import { registerDom, unregisterDom, useFakeTimers } from '@fpp/test-kit/dom'

registerDom()
const { ADDRESS, createWorld, joinGuest, openSeat } = await import('../../../test/harness.tsx')

beforeAll(registerDom)
afterAll(unregisterDom)

/** Every sample started, by name, with its playback rate; and the contexts made. */
const played: { readonly name: string; readonly rate: number }[] = []
const contexts: FakeAudio[] = []
class FakeAudio {
  state = 'running'
  currentTime = 0
  destination = {}
  constructor() {
    contexts.push(this)
  }
  resume = () => Promise.resolve()
  decodeAudioData = (bytes: ArrayBuffer) =>
    Promise.resolve({ name: new TextDecoder().decode(bytes) })
  createGain() {
    return { gain: { value: 1 }, connect: () => {} }
  }
  createBufferSource() {
    const source = {
      buffer: null as { name: string } | null,
      playbackRate: { value: 1 },
      connect: () => {},
      start: () => played.push({ name: source.buffer!.name, rate: source.playbackRate.value }),
    }
    return source
  }
}

/** The addresses of this file's seats, kept apart from the other tests'. */
const BLOCK = 40
const opened: { unmount: () => Promise<void> }[] = []
beforeEach(() => {
  useFakeTimers()
  played.length = 0
  contexts.length = 0
  // The sample's bytes are its name, so a started source says which file it holds.
  globalThis.fetch = ((url: string) =>
    Promise.resolve(
      new Response(
        url
          .split('/')
          .at(-1)!
          .replace(/\.wav.*$/, ''),
      ),
    )) as typeof fetch
  Object.assign(globalThis, { AudioContext: FakeAudio })
})
afterEach(async () => {
  for (const seat of opened.splice(0)) await seat.unmount()
  jest.useRealTimers()
})

/** Every promise a cue started has settled: a sample is fetched, read, decoded and started. */
const settle = () =>
  act(async () => {
    for (let turn = 0; turn < 30; turn += 1) await Promise.resolve()
    await new Promise<void>((done) => setImmediate(done))
  })

describe('sound in the room app', () => {
  test('a new device hears a join and a leave after its first tap, and nothing before it', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      path: `/room/${ADDRESS}`,
      ip: `198.19.${BLOCK}.1`,
      profile: 'Ann',
    })
    opened.push(ann)
    expect(ann.env.store.prefs.get().sound).toBe(true)
    const elapse = async (ms: number) => {
      await world.advance(ms)
      await act(async () => void jest.advanceTimersByTime(ms))
    }
    await elapse(6000)
    expect(contexts).toHaveLength(0)
    const early = joinGuest(world, { name: 'Ben', ip: `198.19.${BLOCK}.2` })
    await world.advance(200)
    await settle()
    expect(played).toEqual([])

    await act(async () => void window.dispatchEvent(new Event('click')))
    expect(contexts).toHaveLength(1)
    const index = early.index()
    await act(async () => void early.client.send({ type: 'seat.leave', payload: {} }))
    await world.advance(500)
    await settle()
    expect(played.map((sample) => sample.name)).toEqual(['joined'])
    expect(played[0]!.rate).toBeLessThan(1)

    const cleo = joinGuest(world, { name: 'Cleo', ip: `198.19.${BLOCK}.3` })
    await world.advance(200)
    await settle()
    expect(cleo.index()).not.toBe(index)
    expect(played.map((sample) => sample.rate)).toEqual([0.7, 1])
  })
})
