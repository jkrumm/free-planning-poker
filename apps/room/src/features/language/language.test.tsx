import { afterAll, beforeAll, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '../../../test/dom.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { createWorld, openSeat } = await import('../../../test/harness.tsx')

beforeAll(registerDom)
afterAll(unregisterDom)

test('the language switches in place, English to German and back, and is remembered', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: '/room', ip: '192.0.2.3' })
  const button = ann.byId('start')
  expect(button.textContent).toBe('Start planning')
  expect(document.documentElement.lang).toBe('en')

  await ann.choose(ann.byId('language'), 'de')
  // The same element, now in German: no reload, no new page.
  expect(ann.byId('start')).toBe(button)
  expect(button.textContent).toBe('Planung starten')
  expect(document.documentElement.lang).toBe('de')
  expect(ann.env.store.prefs.get().language).toBe('de')

  await ann.choose(ann.byId('language'), 'en')
  expect(button.textContent).toBe('Start planning')
  await ann.unmount()
})
