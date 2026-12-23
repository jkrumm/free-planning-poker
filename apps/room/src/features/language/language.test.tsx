import { afterAll, beforeAll, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'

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

test('the way home carries the site’s poker chip and is named by its text alone', async () => {
  const world = createWorld()
  const ann = await openSeat(world, { path: '/room', ip: '192.0.2.4' })
  const home = ann.byId('home')
  const chip = home.querySelector('img')
  expect(chip?.getAttribute('src')).toBe('/favicon.svg')
  expect(chip?.getAttribute('alt')).toBe('')
  expect(home.textContent).toBe('Free-Planning-Poker.com')
  // A language with a long name needs a phone's header for itself: the wordmark is said there and not shown.
  const shown = () => !home.querySelector('span > span')!.classList.contains('sr-only')
  expect(shown()).toBe(true)
  await ann.choose(ann.byId('language'), 'pt-BR')
  expect(shown()).toBe(false)
  expect(home.textContent).toBe('Free-Planning-Poker.com')
  // The address is Latin in every language: under `lang="zh"` basalt drops its tracking, and it outgrows a phone's header.
  await ann.choose(ann.byId('language'), 'zh')
  expect(home.querySelector('span > span')!.getAttribute('lang')).toBe('en')
  await ann.choose(ann.byId('language'), 'en')
  await ann.unmount()
})
