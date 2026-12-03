import { expect, test } from 'bun:test'
import { httpLookup } from '../src/lookup.ts'

const answering = (status: number, body: unknown) =>
  httpLookup({
    origin: 'http://test.example',
    fetch: async () => ({ status, json: async () => body }),
  })('team')

const CREATED = '2026-01-01T00:00:00.000Z'

test('an open room tells its people, players and spectators together', async () => {
  const found = await answering(200, {
    state: 'held',
    access: 'open',
    name: 'Team',
    createdAt: CREATED,
    seats: { players: 2, spectators: 1 },
  })
  expect(found).toEqual({
    kind: 'room',
    createdAt: Date.parse(CREATED),
    name: 'Team',
    access: 'open',
    people: 3,
    primary: null,
    released: false,
  })
})

test('a locked room tells no people, a free address is free and a refusal is no answer', async () => {
  const locked = await answering(200, { state: 'held', access: 'locked', createdAt: CREATED })
  expect(locked).toEqual({
    kind: 'room',
    createdAt: Date.parse(CREATED),
    name: null,
    access: 'locked',
    primary: null,
    released: false,
  })
  expect(await answering(200, { state: 'free' })).toEqual({ kind: 'free' })
  const failed = await answering(503, {}).then(
    () => 'answered',
    (error: Error) => error.message,
  )
  expect(failed).toContain('503')
})
