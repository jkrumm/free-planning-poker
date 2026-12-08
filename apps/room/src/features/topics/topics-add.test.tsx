import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '../../../test/dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { seatedPair, names, add, key } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

describe('the topic queue (docs/v9/UX.md, Decks and facilitation: Topics)', () => {
  test('Enter adds what is in the field; Shift and Enter do not', async () => {
    const { ann, ben } = await seatedPair(1)
    await ann.type(ann.byId('topic-paste'), 'Checkout')
    await key(ann, ann.byId('topic-paste'), 'Enter', { shiftKey: true })
    expect(names(ben)).toEqual(['Untitled topic'])
    await key(ann, ann.byId('topic-paste'), 'Enter')
    expect(names(ben)).toEqual(['Untitled topic', 'Checkout'])
    expect((ann.byId('topic-paste') as HTMLTextAreaElement).value).toBe('')
    await ann.unmount()
    await ben.unmount()
  })

  test('with 199 open topics a paste of three adds one and says that two did not fit', async () => {
    const { ann, ben } = await seatedPair(4)
    await add(ann, Array.from({ length: 198 }, (_, index) => `Topic ${index + 1}`).join('\n'))
    expect(ann.byId('topic-places').dataset['count']).toBe('1')
    expect(ann.maybeById('topic-overflow')).toBeNull()
    await add(ann, 'Last one in\nToo late\nAlso too late')
    expect(names(ben)).toHaveLength(200)
    expect(names(ben).at(-1)).toBe('Last one in')
    expect(ann.byId('topic-overflow').dataset['count']).toBe('2')
    expect(ann.byId('topic-places').dataset['count']).toBe('0')
    expect((ann.byId('topic-paste') as HTMLTextAreaElement).value).toBe('Too late\nAlso too late')
    await ann.unmount()
    await ben.unmount()
  })

  test('a list too long for one frame arrives whole and in order', async () => {
    const { ann, ben } = await seatedPair(5)
    const lines = Array.from({ length: 150 }, (_, index) => `${index} ${'long '.repeat(40)}`.trim())
    await add(ann, lines.join('\n'))
    expect(names(ben).slice(1)).toEqual(lines)
    expect(ann.byId('status').dataset['status']).toBe('live')
    await ann.unmount()
    await ben.unmount()
  })
})
