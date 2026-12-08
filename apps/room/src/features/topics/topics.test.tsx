import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '../../../test/dom.ts'
import type { Pair } from '../../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { found, seatedPair, voteAs, names, add, key } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

const finalsOf = (seat: Pair) => seat.allById('topic-final').map((value) => value.dataset['card'])

test('topics are pasted, renamed, moved and removed; a seat becomes a spectator and another is removed', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.8', profile: 'Ann' })
  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.9', profile: 'Ben' })
  const names = () => ann.allById('topic-name').map((name) => name.textContent)

  await ann.type(ann.byId('topic-paste'), 'Login page\nSearch\nExport')
  await ann.submit(ann.byId('topic-add'))
  expect(names()).toEqual(['Untitled topic', 'Login page', 'Search', 'Export'])
  // One topic's editor is open at a time, by its place in the list.
  const edit = (place: number) => ann.click(ann.allById('topic-edit')[place]!)
  await edit(1)
  await ann.click(ann.byId('topic-down'))
  expect(names()).toEqual(['Untitled topic', 'Search', 'Login page', 'Export'])
  await edit(3)
  await ann.type(ann.byId('topic-title'), 'Export to CSV')
  await ann.submit(ann.byId('topic-rename'))
  await edit(1)
  await ann.click(ann.byId('topic-remove'))
  expect(names()).toEqual(['Untitled topic', 'Login page', 'Export to CSV'])
  expect(ben.allById('topic-name').map((name) => name.textContent)).toEqual(names())

  await ann.click(ann.allById('topic-activate')[0]!)
  expect(ann.byId('round-topic').textContent).toBe('Login page')

  await ben.click(ben.byId('role-toggle'))
  expect(ann.allById('seat-role').map((role) => role.textContent)).toEqual(['player', 'spectator'])
  expect(ben.maybeById('card')).toBeNull()
  await ann.click(ann.byId('kick'))
  await ann.click(found('kick-confirm')!)
  expect(ben.byId('status').dataset['status']).toBe('kicked')
  await ann.unmount()
  await ben.unmount()
})

describe('the topic queue (docs/v9/UX.md, Decks and facilitation: Topics)', () => {
  test('a reference is a link in a new tab where there is an address, and its key where there is none', async () => {
    const { ann, ben } = await seatedPair(2)
    await add(
      ann,
      'SHOP-123 Checkout redesign\nhttps://acme.atlassian.net/browse/SHOP-124 Vouchers\nPlain text',
    )
    expect(names(ben)).toEqual(['Untitled topic', 'Checkout redesign', 'Vouchers', 'Plain text'])
    const refs = ben.allById('topic-ref')
    expect(refs.map((ref) => [ref.tagName, ref.textContent])).toEqual([
      ['SPAN', 'SHOP-123'],
      ['A', 'SHOP-124'],
    ])
    expect(refs[1]!.getAttribute('href')).toBe('https://acme.atlassian.net/browse/SHOP-124')
    expect(refs[1]!.getAttribute('target')).toBe('_blank')
    expect(refs[1]!.getAttribute('rel')).toBe('noopener noreferrer')
    await ann.unmount()
    await ben.unmount()
  })

  test('a topic is moved by its handle with the arrow keys', async () => {
    const { ann, ben } = await seatedPair(3)
    await add(ann, 'One\nTwo')
    const handle = ann.byId('topic-queue').querySelectorAll('li button')[0]!
    const rows = [...ann.byId('topic-queue').querySelectorAll('li')]
    const first = rows.find((row) => row.textContent?.includes('One'))!.querySelector('button')!
    expect(handle).not.toBe(first)
    first.focus()
    await key(ann, first, 'ArrowDown')
    expect(names(ben)).toEqual(['Untitled topic', 'Two', 'One'])
    // The handle keeps the focus, so the arrow can be pressed again.
    expect(document.activeElement).toBe(first)
    await ann.unmount()
    await ben.unmount()
  })

  test('the final value of a closed topic is corrected in the list, for every seat and after a reload', async () => {
    const { ann, ben, open } = await seatedPair(7)
    await voteAs(ann, '5')
    await voteAs(ben, '5')
    await ann.click(ann.byId('reveal'))
    await ann.click(ann.byId('next-topic'))
    expect(finalsOf(ben)).toEqual(['5'])

    await ann.click(ann.allById('topic-edit')[0]!)
    const card = ann.allById('topic-settle').find((button) => button.dataset['card'] === '8')!
    await ann.click(card)
    expect(finalsOf(ann)).toEqual(['8'])
    expect(finalsOf(ben)).toEqual(['8'])
    await ann.unmount()
    const again = await open('Ann', 3)
    expect(finalsOf(again)).toEqual(['8'])
    await again.unmount()
    await ben.unmount()
  })
})
