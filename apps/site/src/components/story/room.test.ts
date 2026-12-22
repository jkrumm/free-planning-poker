/** "What the others receive" runs the room's own rules: no card reaches the other pane before the reveal, both do after it. */
import { describe, expect, test } from 'bun:test'
import { DECKS } from '@fpp/room-core/types'
import { again, openRoom, OTHER, paneLines, paneOf, pick, reveal, YOU } from './room.ts'

const labels = (pane: ReturnType<typeof paneOf>) =>
  pane.votes.map((vote) => vote.card?.label ?? null)
const opened = () => openRoom(['You', 'Pål'], '5')

describe('the two panes', () => {
  test('before the reveal each holds its own card and null for the other', () => {
    const room = pick(opened(), '8')
    expect(labels(paneOf(room, YOU))).toEqual(['8', null])
    expect(labels(paneOf(room, OTHER))).toEqual([null, '5'])
    expect(JSON.stringify(paneOf(room, OTHER))).not.toContain('"8"')
  })

  test('before you pick, the other has voted and you see that, not what', () => {
    const pane = paneOf(opened(), YOU)
    expect(pane.votes).toEqual([{ seat: OTHER, card: null }] as unknown as typeof pane.votes)
  })

  test('a changed mind replaces the card, still unseen', () => {
    const room = pick(pick(opened(), '8'), '13')
    expect(labels(paneOf(room, YOU))).toEqual(['13', null])
    expect(labels(paneOf(room, OTHER))).toEqual([null, '5'])
  })

  test('the reveal gives both the same', () => {
    const room = reveal(pick(opened(), '8'))
    expect(paneOf(room, YOU)).toEqual(paneOf(room, OTHER))
    expect(paneOf(room, YOU).state).toBe('revealed')
    expect(labels(paneOf(room, OTHER))).toEqual(['8', '5'])
  })

  test('a new round hides them again', () => {
    const room = pick(again(reveal(pick(opened(), '8')), '3'), '2')
    expect(labels(paneOf(room, OTHER))).toEqual([null, '3'])
    expect(paneOf(room, YOU).state).toBe('voting')
  })

  // The room decides a topic its players agree on, and a decided topic takes no second round.
  test('after any reveal, the agreed one too, a new round opens and takes any card', () => {
    for (const { label } of DECKS.fibonacci.cards) {
      const room = again(reveal(pick(opened(), label)), '5')
      expect(paneOf(room, YOU).state, label).toBe('voting')
      expect(labels(paneOf(room, YOU)), label).toEqual([null])
      expect(labels(paneOf(reveal(pick(room, label)), OTHER)), label).toEqual([label, '5'])
    }
  })

  test('the same card twice is one vote', () => {
    const room = pick(pick(opened(), '8'), '8')
    expect(labels(paneOf(room, YOU))).toEqual(['8', null])
    expect(paneOf(reveal(room), OTHER).state).toBe('revealed')
  })

  test('the printed lines are the message: joined, they parse to the pane', () => {
    for (const room of [opened(), pick(opened(), '8'), reveal(pick(opened(), '8'))]) {
      const pane = paneOf(room, OTHER)
      const lines = paneLines(pane)
      expect(JSON.parse(lines.map((line) => line.text).join('\n'))).toEqual(pane)
      expect(Math.max(...lines.map((line) => line.text.length))).toBeLessThanOrEqual(46)
    }
  })
})
