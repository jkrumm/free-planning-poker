import { afterAll, beforeAll, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '../../../test/dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { found, railTo } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

test('topics are pasted, renamed, moved and removed; a seat becomes a spectator and another is removed', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.8', profile: 'Ann' })
  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.9', profile: 'Ben' })
  const names = () => ann.allById('topic-name').map((name) => name.textContent)

  await railTo(ann, 'topics')
  await railTo(ben, 'topics')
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

  await railTo(ann, 'people')
  await railTo(ben, 'people')
  await ben.click(ben.byId('role-toggle'))
  expect(ann.allById('seat-role').map((role) => role.textContent)).toEqual(['player', 'spectator'])
  expect(ben.maybeById('card')).toBeNull()
  await ann.click(ann.byId('kick'))
  await ann.click(found('kick-confirm')!)
  expect(ben.byId('status').dataset['status']).toBe('kicked')
  await ann.unmount()
  await ben.unmount()
})
