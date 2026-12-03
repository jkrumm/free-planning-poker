import { expect, test } from 'bun:test'
import { RUNTIME_LIMITS } from '@fpp/room-core/server'
import type { Topic, TopicInput } from '@fpp/room-core/types'
import { batches, placesLeft } from './topics.rules.ts'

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
