import { afterAll, beforeAll, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { ADDRESS, createWorld, openSeat } = await import('../../test/harness.tsx')
const { found } = await import('../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

test('the removal question names the seat, says what follows, and starts on Cancel', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.10', profile: 'Ann' })
  const ben = await openSeat(world, { path: `/room/${ADDRESS}`, ip: '192.0.2.11', profile: 'Ben' })
  await ann.click(ann.byId('kick'))
  const dialog = found('kick-dialog')!
  // The seat's name is the heading, and the consequence is the dialog's own description, not a paragraph among the answers.
  expect(dialog.querySelector('[data-slot="alert-dialog-title"]')?.textContent).toBe(
    'Remove Ben from the room?',
  )
  expect(dialog.querySelector('[data-slot="alert-dialog-description"]')?.textContent).toBe(
    'They can take a seat again with the link.',
  )
  // Remove is the destructive answer; Cancel is the plain one.
  expect(found('kick-confirm')!.className).toContain('bg-bad-tint')
  expect(found('kick-cancel')!.className).not.toContain('bg-bad-tint')
  // A stray Enter keeps the seat: Enter acts on the focused button, and the focus starts on Cancel.
  expect(document.activeElement).toBe(found('kick-cancel'))
  expect(ben.byId('status').dataset['status']).toBe('live')
  await ann.unmount()
  await ben.unmount()
})
