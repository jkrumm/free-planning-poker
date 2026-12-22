import { expect, test } from 'bun:test'
import { everyoneLines } from './result.ts'

// Names of 13 and 8 letters: in seat order they take three lines of 27, sorted by who voted first only two.
const [anne, bert, carl, dora] = ['Anne-Charlote', 'Bert-Johannes', 'Carlotta', 'Dorothea']

test('a vote never changes the lines kept for everybody’s names', () => {
  const room = { first: 27, more: 27 }
  const before = everyoneLines([anne!], [bert!, carl!, dora!], room)
  const after = everyoneLines([anne!, carl!], [bert!, dora!], room)
  expect(after).toBe(before)
})
