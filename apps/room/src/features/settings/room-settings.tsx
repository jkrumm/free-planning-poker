import { type Command, type TimerSeconds, type View } from '@fpp/room-core/types'
import { plural } from '@lingui/core/macro'
import { useLingui } from '@lingui/react/macro'
import { FormField, FormSection } from 'basalt-ui/controls'
import { NativeSelect } from 'basalt-ui/ui/select'
import { Switch } from 'basalt-ui/ui/switch'
import { useRoomContext } from '../../shell/room-context.tsx'
import { DeckField } from './deck-field.tsx'

const TIMERS: readonly TimerSeconds[] = [0, 30, 60, 120]
const COUNTDOWNS: readonly number[] = [0, 1, 3, 5, 10]
const seconds = (count: number) => plural(count, { one: '# second', other: '# seconds' })

/** What the room is set to; any seat changes it and every seat sees the change at once. */
export function RoomSettings() {
  const { view, run } = useRoomContext()
  return view === null ? null : <Group view={view} run={run} />
}

function Group(props: { readonly view: View; readonly run: (command: Command) => Promise<void> }) {
  const { t } = useLingui()
  const { settings } = props.view.room
  const set = (payload: Extract<Command, { type: 'room.setSettings' }>['payload']) =>
    void props.run({ type: 'room.setSettings', payload })
  const { activity } = props.view
  const roundDeck = activity.rounds.find((round) => round.id === activity.current)?.deck ?? null
  const countdowns = COUNTDOWNS.includes(settings.revealCountdown)
    ? COUNTDOWNS
    : [...COUNTDOWNS, settings.revealCountdown].toSorted((a, b) => a - b)
  return (
    <div data-testid="settings-room">
      <FormSection title={t`This room`} description={t`For everyone at the table.`}>
        <DeckField deck={settings.deck} roundDeck={roundDeck} set={set} />
        <FormField
          label={t`Reveal automatically when everyone has voted`}
          control={{
            useValue: () => [settings.autoReveal, (autoReveal: boolean) => set({ autoReveal })],
          }}
        >
          {(bind) => <Switch {...bind} data-testid="auto-reveal" />}
        </FormField>
        <FormField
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
      </FormSection>
    </div>
  )
}
