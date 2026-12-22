import { expect, test } from 'bun:test'
import { RUNTIME_LIMITS } from '@fpp/room-core/server'
import type { Topic, TopicInput } from '@fpp/room-core/types'
import { afterSend, batches, placesLeft, sendInTurn } from './topics.rules.ts'

const input = (title: string, url: string | null = null): TopicInput => ({ title, url, ref: null })

test('queued and active topics take a place, closed ones do not', () => {
  const states = ['active', 'queued', 'queued', 'done', 'skipped'] as const
  const topics = states.map((state) => ({ state }) as Topic)
  expect(placesLeft(topics)).toBe(197)
  expect(placesLeft(Array.from({ length: 201 }, () => ({ state: 'queued' }) as Topic))).toBe(0)
})

test('a short list is one command, and no list is none', () => {
  expect(batches([input('One'), input('Two')])).toEqual([[input('One'), input('Two')]])
  expect(batches([])).toEqual([])
})

test('200 long topics are cut into frames the room reads, in their order', () => {
  const topics = Array.from({ length: 200 }, (_, index) =>
    input(`${index} ${'"'.repeat(290)}`, `https://example.com/${'a'.repeat(2000)}`),
  )
  const cut = batches(topics)
  expect(cut.flat()).toEqual(topics)
  for (const part of cut) {
    const frame = JSON.stringify({
      t: 'cmd',
      id: '00000000-0000-7000-8000-000000000000',
      command: { type: 'topic.add', payload: { topics: part } },
    })
    expect(frame.length).toBeLessThanOrEqual(RUNTIME_LIMITS.maxFrame)
  }
})

test('batches go in turn, and a refused one stops the rest', async () => {
  const cut = [[input('One'), input('Two')], [input('Three')], [input('Four')]]
  const sent: (readonly TopicInput[])[] = []
  const send = (refused: number) => async (batch: readonly TopicInput[]) => {
    sent.push(batch)
    return { ok: sent.length !== refused }
  }
  expect(await sendInTurn(cut, send(2))).toEqual({ added: 2, failed: true })
  expect(sent).toEqual(cut.slice(0, 2))
  sent.length = 0
  expect(await sendInTurn(cut, send(0))).toEqual({ added: 4, failed: false })
  expect(sent).toEqual(cut)
})

test('after a send the file keeps what did not go, and a file chosen meanwhile stays whole', () => {
  const sent = [input('One'), input('Two'), input('Three')]
  const read = { ok: true, topics: sent } as const
  const stopped = { added: 1, failed: true }
  const all = { added: 3, failed: false }
  expect(afterSend(read, sent, stopped)).toEqual({ ok: true, topics: sent.slice(1) })
  expect(afterSend(read, sent, all)).toBeNull()
  // Topics beyond the queue's places are no refusal: the preview goes.
  expect(afterSend(read, sent, { added: 2, failed: false })).toBeNull()
  const other = { ok: true, topics: [input('Four')] } as const
  expect(afterSend(other, sent, stopped)).toBe(other)
  expect(afterSend(other, sent, all)).toBe(other)
  expect(afterSend(null, sent, all)).toBeNull()
})
