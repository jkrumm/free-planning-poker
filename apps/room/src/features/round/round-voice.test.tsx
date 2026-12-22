import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import type { Tab } from '../../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { found, table, cardOf } = await import('../../../test/helpers.ts')

beforeAll(registerDom)
afterAll(unregisterDom)

/** Every line added to a seat's live region, in order: what a screen reader is given to read. */
function record(seat: Tab) {
  const heard: string[] = []
  new MutationObserver((changes) => {
    for (const change of changes)
      for (const node of change.addedNodes) heard.push(node.textContent ?? '')
  }).observe(seat.byId('announcer'), { childList: true })
  return heard
}

describe('the voice of a round (docs/v9/UX.md, Accessibility)', () => {
  test('a whole round, as heard: each thing once, and nothing of a value before the reveal', async () => {
    const { world, seats, close } = await table(['Ann', 'Ben', 'Cleo'], 40)
    const [ann, ben, cleo] = seats as [Tab, Tab, Tab]
    await world.advance(5_000)
    const heard = record(ann)

    await ben.click(cardOf(ben, '3'))
    // Within 3 s of the last count the next one waits.
    await cleo.click(cardOf(cleo, '8'))
    await world.advance(3_000)
    const beforeReveal = heard.length
    await ann.click(cardOf(ann, '5'))
    await ann.click(ann.byId('centre-reveal'))
    await world.advance(1_000)
    await ann.click(found('decide')!.querySelector('button')!)
    await world.advance(1_000)
    await ann.click(ann.byId('next-topic'))
    await world.advance(5_000)

    expect(heard).toEqual([
      '1 of 3 voted',
      '2 of 3 voted',
      '3 of 3 voted',
      'Cards revealed. Spread from 3 to 8, average 5.3.',
      'Decided: 5',
      'New topic.',
    ])
    for (const line of heard.slice(0, beforeReveal)) expect(line).toMatch(/^\d of \d voted$/)
    await close()
  })

  test('a countdown to an automatic reveal is one line', async () => {
    const { world, seats, close } = await table(['Ann', 'Ben'], 41, { autoReveal: true })
    const [ann, ben] = seats as [Tab, Tab]
    const heard = record(ann)
    await ann.click(cardOf(ann, '5'))
    await ben.click(cardOf(ben, '5'))
    await world.advance(5_000)
    expect(heard.filter((line) => line.startsWith('Revealing'))).toEqual(['Revealing in 3 seconds'])
    expect(heard).toContain('Cards revealed. Everyone played 5.')
    await close()
  })
})
