import { describe, test } from 'bun:test'
import { expectEveryFrameRenders, floorShare } from '../test/floor.tsx'

describe('the floor of the scorecard, where no browser is needed', () => {
  // One test per scenario: the loop as one test took 12 s of CPU on a step host and 30 s beside another worker, which is bun's timeout here.
  for (const scenario of floorShare(1))
    test(`every frame of ${scenario.id} renders in every container`, () =>
      expectEveryFrameRenders(scenario))
})
