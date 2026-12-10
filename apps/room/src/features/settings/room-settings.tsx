import { type Command, type TimerSeconds, type View } from '@fpp/room-core/types'
import { currentRound } from '@fpp/room-core/view'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { FormField } from 'basalt-ui/controls'
import { NativeSelect } from 'basalt-ui/ui/select'
import { Switch } from 'basalt-ui/ui/switch'
import { useRoomContext } from '../../shell/room-context.tsx'
import { DeckField } from './deck-field.tsx'

const TIMERS: readonly TimerSeconds[] = [0, 30, 60, 120]
const COUNTDOWNS: readonly number[] = [0, 1, 3, 5, 10]
const seconds = (count: number) => plural(count, { one: '# second', other: '# seconds' })

type Set = (payload: Extract<Command, { type: 'room.setSettings' }>['payload']) => void

/** What every seat is told to change and every seat sees change at once; `undefined` before the room is there. */
function useRoomSettings(): { readonly view: View; readonly set: Set } | undefined {
  const { view, run } = useRoomContext()
  if (view === null) return undefined
  return { view, set: (payload) => void run({ type: 'room.setSettings', payload }) }
}

/** The room's settings a team changes: the cards and whether they turn by themselves. */
export function RoomSettings() {
  const { t } = useLingui()
  const room = useRoomSettings()
  if (room === undefined) return null
  const { settings } = room.view.room
  const { set } = room
  return (
    <>
      <DeckField deck={settings.deck} roundDeck={currentRound(room.view).deck} set={set} />
      <FormField
        layout="row"
        label={t`Reveal automatically when everyone has voted`}
        control={{
          useValue: () => [settings.autoReveal, (autoReveal: boolean) => set({ autoReveal })],
        }}
      >
        {(bind) => <Switch {...bind} data-testid="auto-reveal" />}
      </FormField>
    </>
  )
}

/** The rest of the room's settings. */
export function RoomMoreSettings() {
  const { t } = useLingui()
  const room = useRoomSettings()
  if (room === undefined) return null
  const { settings } = room.view.room
  const { set } = room
  const countdowns = COUNTDOWNS.includes(settings.revealCountdown)
    ? COUNTDOWNS
    : [...COUNTDOWNS, settings.revealCountdown].toSorted((a, b) => a - b)
  return (
    <>
      <FormField
        layout="stack"
        label={t`Wait before an automatic reveal`}
        disabled={!settings.autoReveal}
        control={{
          useValue: () => [
            String(settings.revealCountdown),
            (value: string) => set({ revealCountdown: Number(value) }),
          ],
        }}
      >
        {(bind) => (
          <NativeSelect
            {...bind}
            data-testid="setting-countdown"
            options={countdowns.map((count) => ({ value: String(count), label: seconds(count) }))}
          />
        )}
      </FormField>
      <FormField
        layout="stack"
        label={t`Round timer`}
        description={t`Applies from the next round.`}
        control={{
          useValue: () => [
            String(settings.timer),
            (value: string) => set({ timer: Number(value) as TimerSeconds }),
          ],
        }}
      >
        {(bind) => (
          <NativeSelect
            {...bind}
            data-testid="setting-timer"
            options={TIMERS.map((count) => ({
              value: String(count),
              label: count === 0 ? t`Off` : seconds(count),
            }))}
          />
        )}
      </FormField>
      <FormField
        layout="row"
        label={t`Reactions`}
        description={t`Seats may throw emoji at each other.`}
        control={{
          useValue: () => [
            settings.reactions !== false,
            (reactions: boolean) => set({ reactions }),
          ],
        }}
      >
        {(bind) => <Switch {...bind} data-testid="setting-reactions" />}
      </FormField>
    </>
  )
}
