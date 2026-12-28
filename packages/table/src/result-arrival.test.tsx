/**
 * When the result's parts arrive in a sheet. A file of its own: the parts are lazy and load once per process, so only
 * a fresh process sees one that has not loaded yet.
 */
import { playScript, type Script } from '@fpp/room-core/sim'
import { expect, test } from 'bun:test'
import { Suspense } from 'react'
import { renderToString } from 'react-dom/server'
import { MESSAGES } from '../test/messages.ts'
import { CONTAINERS } from './scenarios.ts'
import { PokerTable } from './table.tsx'

const [phone] = CONTAINERS
const room = (actions: Script['steps'][number]['actions']) =>
  playScript({ seed: 1, room: 'Team', steps: [{ after: 0, actions }] }).at(-1)!
const player = { do: 'join', name: 'Mara', role: 'player' } as const
const spectator = { do: 'join', name: 'Zoë', role: 'spectator' } as const

const sheet = ({ view, now }: ReturnType<typeof room>) =>
  renderToString(
    <Suspense fallback="loading">
      <PokerTable
        view={view}
        now={now}
        before={null}
        size={phone}
        part="result"
        preferences={{ calm: false, reducedMotion: true, sound: false, theme: 'light' }}
        messages={MESSAGES}
        onIntent={() => undefined}
        effects={[]}
      />
    </Suspense>,
  )

test('once a sheet shows the result, the people who watch are in it from the first frame', async () => {
  // As the room has it at the reveal: its felt has loaded the result panel, and nobody watched yet.
  const alone = room([player])
  let shown = sheet(alone)
  for (let load = 0; load < 3 && shown.includes('loading'); load += 1) {
    await Promise.all([import('./panel.tsx'), import('./voters.tsx')])
    shown = sheet(alone)
  }
  expect(shown).toContain('<table')
  expect(sheet(room([player, spectator]))).toContain('data-testid="spectators"')
})
