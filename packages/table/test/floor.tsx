import { expect } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { playScript } from '@fpp/room-core/sim'
import { CONTAINERS, type Scenario, SCENARIOS } from '../src/scenarios.ts'
import { PokerTable } from '../src/table.tsx'
import { MESSAGES } from './messages.ts'

/** The floor's files, each rendering one share of the scenarios: a share is every third scenario, so the shares cost alike. */
export const FLOOR_SHARES = 3

export const floorShare = (share: number): Scenario[] =>
  SCENARIOS.filter((_, index) => index % FLOOR_SHARES === share)

/** Every frame of the scenario renders, in every container, to markup. */
export const expectEveryFrameRenders = (scenario: Scenario): void => {
  for (const frame of playScript(scenario.script))
    for (const container of CONTAINERS)
      expect(
        renderToStaticMarkup(
          <PokerTable
            view={frame.view}
            now={frame.now}
            size={container}
            preferences={{ calm: false, reducedMotion: false, sound: false, theme: 'dark' }}
            messages={MESSAGES}
            onIntent={() => undefined}
            effects={[]}
          />,
        ).length,
      ).toBeGreaterThan(0)
}
