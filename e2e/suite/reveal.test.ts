/**
 * No journey clicks the reveal button itself: a vote shows first on the page of the seat that cast it, and a reveal
 * clicked on another seat before it arrived there is held by the "still thinking" question, so no command is sent and the
 * round stays open. `reveal` of room.ts waits for every vote first.
 */
import { expect, test } from 'bun:test'
import { suiteSources } from './cap.ts'

const CLICKS_REVEAL = /getByTestId\((['"])reveal\1\)\s*\.(?:click|tap)\(/

test('every journey reveals through the helper that waits for every vote', async () => {
  const clicking = Object.entries(await suiteSources())
    .filter(([, source]) => CLICKS_REVEAL.test(source))
    .map(([name]) => name)
  expect(clicking.toSorted()).toEqual([])
})
