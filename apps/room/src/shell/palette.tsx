import { useLingui } from '@lingui/react'
import { msg } from '@lingui/core/macro'
import { CommandPalette, defineCommands, useHotkey } from 'basalt-ui/shell'
import { useEffect, useRef } from 'react'
import type { KeyProps } from './feature.ts'
import { useFeatures } from './registry.ts'
import { SWAP_LABEL, swapRole } from './role.ts'
import type { RoomContextValue } from './room-context.tsx'

const OPEN_SETTINGS = msg`Open settings`
const OPEN_PEOPLE = msg`Open people`
const OPEN_TOPICS = msg`Open topics`
const OPEN_INSIGHTS = msg`Open insights`
const CLOSE_PANEL = msg`Close the panel`

/**
 * A feature's key that is no command (`RoomFeature.keys`); a held key does not repeat. Two seats in one document (the
 * tests) bind the same digits, and both bindings fire as they would under the engine's warning. The warning is
 * basalt-ui's upstream gap (basalt-ui issue_8952); a later row deletes the option when basalt-ui allows it by default.
 */
function Key({ chord, onPress }: KeyProps) {
  useHotkey(chord, onPress, { ignoreInputs: true, requireReset: true, conflictBehavior: 'allow' })
  return null
}

/**
 * Every feature's commands as one basalt-ui command set: listed in the palette (Mod+K, and `?` for the keys), each bound
 * to its chord. The set is built again with the room, the features and the language, so a command sees the room as it is.
 */
export function RoomPalette(props: {
  readonly room: RoomContextValue
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
  /** The keys are bound: this component's chunk follows the table (room-shell.tsx). */
  readonly onBound: () => void
}) {
  const { i18n } = useLingui()
  const features = useFeatures()
  const { room, onBound } = props
  // After the palette's own effects, which bind the chords.
  const told = useRef(false)
  useEffect(() => {
    if (told.current) return
    told.current = true
    onBound()
  }, [onBound])
  const commands = defineCommands(
    Object.fromEntries([
      // The rail's keys (use-rail.tsx names them in the tips): P, T, I and S open a panel, backslash closes it. Below 700 px each opens
      // its sheet.
      [
        'room.people',
        { label: i18n._(OPEN_PEOPLE), chord: 'P', run: () => room.openPanel('people') },
      ],
      [
        'room.topics',
        { label: i18n._(OPEN_TOPICS), chord: 'T', run: () => room.openPanel('topics') },
      ],
      [
        'room.insights',
        { label: i18n._(OPEN_INSIGHTS), chord: 'I', run: () => room.openPanel('insights') },
      ],
      [
        'room.settings',
        { label: i18n._(OPEN_SETTINGS), chord: 'S', run: () => room.openSettings() },
      ],
      [
        'room.close-panel',
        { label: i18n._(CLOSE_PANEL), chord: '\\', run: () => room.closePanel() },
      ],
      // The own seat's swap, named by the role it has now; the hand holds its button (seat-switch.tsx).
      [
        'room.role',
        {
          label: i18n._(SWAP_LABEL[room.self?.role ?? 'player']),
          chord: 'W',
          run: () => swapRole(room),
        },
      ],
      ...features.flatMap((feature) =>
        (feature.commands ?? []).map((command) => {
          const { chord } = command
          return [
            `${feature.id}.${command.id}`,
            {
              label: i18n._(command.label),
              run: () => command.run(room),
              ...(chord === undefined ? {} : { chord }),
            },
          ] as const
        }),
      ),
    ]),
  )
  return (
    <>
      <CommandPalette commands={commands} open={props.open} onOpenChange={props.onOpenChange} />
      {features.map(({ id, keys: Keys }) =>
        Keys === undefined ? null : <Keys key={id} Key={Key} />,
      )}
    </>
  )
}
