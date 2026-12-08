import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { PROTOCOL_VERSION } from '@fpp/room-core/types'
import { registerDom, unregisterDom } from '../../../test/dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')

beforeAll(registerDom)
afterAll(unregisterDom)

const answer = (status: number) => async () => ({ status, json: async () => ({}) })

describe('the feedback panel', () => {
  const path = `/room/${ADDRESS}`

  test('a sent text reaches the API once, with its title and details and neither the address nor a display name', async () => {
    const world = createWorld()
    const ann = await openSeat(world, {
      panel: 'feedback',
      path,
      ip: '192.0.2.40',
      profile: 'Marker Ann',
      fetch: answer(200),
    })
    await ann.type(ann.byId('feedback-title'), 'Tiles overlap')
    await ann.type(ann.byId('feedback-text'), 'Below 360 px')
    await ann.submit(ann.byId('feedback-send'))
    expect(ann.requests).toEqual([
      {
        url: 'http://test.example/api/feedback',
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: {
          title: 'Tiles overlap',
          text: 'Below 360 px',
          version: `protocol ${PROTOCOL_VERSION}`,
          route: '/room',
        },
      },
    ])
    expect(JSON.stringify(ann.requests)).not.toContain('Marker Ann')
    expect(ann.byId('feedback-sent').textContent).toBe('Thank you. Your feedback was sent.')
    expect(ann.maybeById('feedback-form')).toBeNull()
    await ann.unmount()
  })

  test('each refusal shows its own message and keeps the text; a blank title sends nothing', async () => {
    let status = 400
    const world = createWorld()
    const ann = await openSeat(world, {
      panel: 'feedback',
      path,
      ip: '192.0.2.41',
      profile: 'Ben',
      fetch: async () => ({ status, json: async () => ({}) }),
    })
    await ann.type(ann.byId('feedback-title'), 'Still here')
    await ann.type(ann.byId('feedback-text'), 'Kept text')
    const messages = new Set<string>()
    for (const [code, outcome] of [
      [400, 'invalid'],
      [429, 'busy'],
      [502, 'failed'],
      [503, 'unavailable'],
    ] as const) {
      status = code
      await ann.submit(ann.byId('feedback-send'))
      const shown = ann.byId('feedback-refused')
      expect(shown.dataset['outcome']).toBe(outcome)
      messages.add(shown.textContent ?? '')
      expect((ann.byId('feedback-title') as HTMLInputElement).value).toBe('Still here')
      expect((ann.byId('feedback-text') as HTMLTextAreaElement).value).toBe('Kept text')
    }
    expect(messages.size).toBe(4)
    expect(ann.requests).toHaveLength(4)
    await ann.type(ann.byId('feedback-title'), '   ')
    await ann.submit(ann.byId('feedback-send'))
    expect(ann.byId('feedback-refused').dataset['outcome']).toBe('untitled')
    expect(ann.requests).toHaveLength(4)
    await ann.unmount()
  })
})
