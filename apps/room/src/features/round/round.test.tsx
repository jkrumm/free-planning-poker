import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { registerDom, unregisterDom } from '@fpp/test-kit/dom'
import { act as flush } from 'react'
import type { Tab } from '../../../test/helpers.ts'

// React decides what the page supports when it loads, so the app (and its harness) load after the DOM is there.
registerDom()
const { found, table, cardOf, pressed, stateOf, railTo } = await import('../../../test/helpers.ts')

/** Every line the live region holds, oldest first. */
const heardBy = (seat: Tab) => [...seat.byId('announcer').children].map((line) => line.textContent)

beforeAll(registerDom)
afterAll(unregisterDom)

describe('the round bar and the keys (docs/v9/UX.md, Flows, A round; Accessibility)', () => {
  test('a reveal with a seat still thinking asks first, again after a refusal; with every card in it reveals at once', async () => {
    const { seats, close } = await table(['Ann', 'Ben'], 2)
    const [ann, ben] = seats as [Tab, Tab]
    expect((ann.byId('centre-reveal') as HTMLButtonElement).disabled).toBe(true)
    // The way to take a vote back has its place before there is a vote, so the count beside it stands still.
    const besideCount = () => ann.byId('vote-meter').parentElement!.nextElementSibling!
    expect(besideCount().className).toBe('size-ctl')
    await ann.click(cardOf(ann, '5'))
    expect(besideCount().querySelector('[data-testid=clear-vote]')).not.toBeNull()

    await ann.click(ann.byId('centre-reveal'))
    expect(found('confirm-reveal')?.textContent).toContain('1 still thinking. Reveal anyway?')
    await ann.click(found('reveal-cancel')!)
    expect(stateOf(ann)).toBe('voting')

    // The table's centre offers the next step too, through the same confirmation, and Reset starts the round again.
    await ann.click(ann.byId('centre-reveal'))
    expect(found('confirm-reveal')?.textContent).toContain('1 still thinking. Reveal anyway?')
    await ann.click(found('reveal-cancel')!)
    await ann.click(ann.byId('centre-reset'))
    expect(pressed(ann)).toEqual([])
    expect((ann.byId('centre-reveal') as HTMLButtonElement).disabled).toBe(true)
    await ann.click(cardOf(ann, '5'))
    await ben.click(cardOf(ben, '5'))
    const takeBack = ann.byId('clear-vote')
    await ann.click(ann.byId('centre-reveal'))
    expect(stateOf(ann)).toBe('revealed')
    expect(heardBy(ben)).toContain('Cards revealed. Everyone played 5.')
    // A button of its own: "Take back my vote" would fade into it, dark words on a darkening face.
    expect(ann.byId('next-topic')).not.toBe(takeBack)

    // A unanimous reveal decided the topic, so there is nothing to vote on again.
    expect(ann.maybeById('revote')).toBeNull()
    expect(ann.maybeById('centre-revote')).toBeNull()
    expect(ann.maybeById('centre-reset')).toBeNull()
    // The next topic's title fades in; the one a person came in on stands.
    const title = () => ann.byId('round-topic').querySelector('.font-semibold')!.className
    expect(title()).not.toContain('animate-enter-item')
    await ann.click(ann.byId('next-topic'))
    expect(title()).toContain('animate-enter-item')
    await ann.click(cardOf(ann, '3'))
    expect(heardBy(ben)).toContain('1 of 2 voted')
    await ben.click(cardOf(ben, '8'))
    await ben.click(ben.byId('centre-reveal'))
    expect(found('confirm-reveal')).toBeNull()
    expect(stateOf(ben)).toBe('revealed')
    expect(heardBy(ann)).toContain('Cards revealed. Spread from 3 to 8, average 5.5.')
    await ann.click(ann.byId('next-topic'))
    await ann.click(cardOf(ann, '5'))
    await ben.click(cardOf(ben, '?'))
    await ben.click(ben.byId('centre-reveal'))
    expect(heardBy(ann)).toContain('Cards revealed. Every estimate is 5.')
    await close()
  })

  test('a reveal with a seat that never voted announces the spread, not that everyone played', async () => {
    const { seats, close } = await table(['Ann', 'Ben'], 2)
    const [ann, ben] = seats as [Tab, Tab]
    await ann.click(cardOf(ann, '3'))
    await ann.click(ann.byId('centre-reveal'))
    await ann.click(found('reveal-confirm')!)
    expect(stateOf(ann)).toBe('revealed')
    expect(heardBy(ben)).toContain('Cards revealed. Every estimate is 3.')
    await close()
  })
})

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
