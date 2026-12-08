import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { act as flush } from 'react'
import { registerDom, unregisterDom } from '../../../test/dom.ts'
import type { Tab } from '../../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { table, railTo } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

describe('the round topic (docs/v9/UX.md, Flows, A round)', () => {
  test('the topic is edited in place: Enter saves, Escape gives up', async () => {
    const { world, seats, close } = await table(['Ann', 'Ben'], 4)
    const [ann, ben] = seats as [Tab, Tab]
    expect(ann.byId('round-topic').textContent).toBe('Untitled topic')
    await ann.click(ann.byId('round-topic'))
    await ann.type(ann.byId('round-topic-input'), 'Checkout')
    await ann.submit(ann.byId('round-topic-input'))
    expect(ben.byId('round-topic').textContent).toBe('Checkout')

    await ann.click(ann.byId('round-topic'))
    await ann.type(ann.byId('round-topic-input'), 'Never mind')
    await flush(async () => {
      ann
        .byId('round-topic-input')
        .dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }),
        )
    })
    await world.advance(500)
    expect(ann.maybeById('round-topic-input')).toBeNull()
    expect(ben.byId('round-topic').textContent).toBe('Checkout')

    // A field left untouched does not write its old title over a rename made meanwhile.
    await ann.click(ann.byId('round-topic'))
    await railTo(ben, 'topics')
    await ben.click(ben.byId('topic-edit'))
    await ben.type(ben.byId('topic-title'), 'Payment')
    await ben.submit(ben.byId('topic-rename'))
    expect(ben.byId('round-topic').textContent).toBe('Payment')
    await ann.submit(ann.byId('round-topic-input'))
    expect(ben.byId('round-topic').textContent).toBe('Payment')
    await close()
  })
})
