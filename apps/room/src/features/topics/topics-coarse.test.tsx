import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '../../../test/dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../../test/harness.tsx')
const { found } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

/** One seat with the Topics panel open (a sheet below 700 px, the rail's panel above), on a pointer of the given kind. */
const topics = async (
  block: number,
  input: { readonly width: number; readonly coarse: boolean },
) => {
  const world = createWorld()
  const { width, coarse } = input
  const seat = await openSeat(world, {
    path: `/room/${ADDRESS}?panel=topics`,
    ip: `198.51.100.${block}`,
    profile: 'Ann',
    width,
    panel: 'topics',
    screen: { read: () => ({ short: false, width, coarse }), watch: () => () => {} },
  })
  expect(found('topic-queue') === null).toBe(false)
  return seat
}

describe('the CSV import is a desktop\u2019s (docs/v9/evidence/room-verdict-2.md, note 4)', () => {
  test('a finger in the phone frame is offered the pasted list and no CSV drop zone', async () => {
    const seat = await topics(141, { width: 360, coarse: true })
    expect(found('topic-paste') === null).toBe(false)
    expect(found('topic-csv') === null).toBe(true)
    await seat.unmount()
  })

  test('a mouse in a narrow window keeps the drop zone', async () => {
    const seat = await topics(143, { width: 360, coarse: false })
    expect(found('topic-csv') === null).toBe(false)
    await seat.unmount()
  })

  test('a finger on a tablet, where the rail stands, keeps it too', async () => {
    const seat = await topics(145, { width: 1280, coarse: true })
    expect(found('topic-csv') === null).toBe(false)
    await seat.unmount()
  })
})
