/**
 * No journey clicks the reveal button itself: a vote shows first on the page of the seat that cast it, and a reveal
 * clicked on another seat before it arrived there is held by the "still thinking" question, so no command is sent and the
 * round stays open. `reveal` of room.ts waits for every vote first.
 */
import { expect, test } from 'bun:test'
import { suiteSources } from './cap.ts'

// The locator in any form, not only a click on the same line: a journey can bind it first and click the variable.
const REVEAL_BUTTON = /getByTestId\((['"])reveal\1\)/

test('every journey reveals through the helper that waits for every vote', async () => {
  const holding = Object.entries(await suiteSources())
    .filter(([, source]) => REVEAL_BUTTON.test(source))
    .map(([name]) => name)
  expect(holding.toSorted()).toEqual([])
})
