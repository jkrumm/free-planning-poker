import { useLingui } from '@lingui/react'
import { msg } from '@lingui/core/macro'
import { CommandPalette, defineCommands, useHotkey } from 'basalt-ui/shell'
import { useEffect, useRef } from 'react'
import type { KeyProps } from './feature.ts'
import { useFeatures } from './registry.ts'
import { SWAP_LABEL, swapRole } from './role.ts'
import type { RoomContextValue } from './room-context.tsx'
import { isCharacterKey, useShortcuts } from './use-shortcuts.ts'

const OPEN_SETTINGS = msg`Open settings`
const OPEN_PEOPLE = msg`Open people`
const OPEN_TOPICS = msg`Open topics`
const OPEN_INSIGHTS = msg`Open insights`
const CLOSE_PANEL = msg`Close the panel`

/**
 * A feature's key that is no command (`RoomFeature.keys`); a held key does not repeat. Two seats in one document (the
 * tests) bind the same digits, and both bindings fire.
 */
function Key({ chord, onPress }: KeyProps) {
  useHotkey(chord, onPress, { ignoreInputs: true, requireReset: true })
  return null
}

/**
 * basalt-ui binds `?` to its list of keys itself and takes no switch for it (upstream issue_9626): with the single keys
 * off this takes the press first, and basalt-ui leaves a press somebody has taken.
 */
function MuteHelpKey() {
  useHotkey({ key: '?' }, (event) => event.preventDefault(), { capture: true, ignoreInputs: true })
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
  const shortcuts = useShortcuts()
  // After the palette's own effects, which bind the chords.
  const told = useRef(false)
  useEffect(() => {
    if (told.current) return
    told.current = true
    onBound()
  }, [onBound])
  const bound = (chord: string | undefined) =>
    chord === undefined || (!shortcuts && isCharacterKey(chord)) ? {} : { chord }
  const commands = defineCommands(
    Object.fromEntries([
      // The rail's keys (use-rail.tsx names them in the tips): P, T, I and S open a panel, backslash closes it. Below 700 px each opens
      // its sheet.
      [
        'room.people',
        { label: i18n._(OPEN_PEOPLE), ...bound('P'), run: () => room.openPanel('people') },
      ],
      [
        'room.topics',
        { label: i18n._(OPEN_TOPICS), ...bound('T'), run: () => room.openPanel('topics') },
      ],
      [
        'room.insights',
        { label: i18n._(OPEN_INSIGHTS), ...bound('I'), run: () => room.openPanel('insights') },
      ],
      [
        'room.settings',
        { label: i18n._(OPEN_SETTINGS), ...bound('S'), run: () => room.openSettings() },
      ],
      [
        'room.close-panel',
        { label: i18n._(CLOSE_PANEL), ...bound('\\'), run: () => room.closePanel() },
      ],
      // The own seat's swap, named by the role it has now; the hand holds its button (seat-switch.tsx).
      [
        'room.role',
        {
          label: i18n._(SWAP_LABEL[room.self?.role ?? 'player']),
          ...bound('W'),
          run: () => swapRole(room),
        },
      ],
      ...features.flatMap((feature) =>
        (feature.commands ?? []).flatMap((command) => {
          // A command that only names keys (the digits) has nothing to list once they are off.
          if (command.keysOnly === true && !shortcuts) return []
          const entry = [
            `${feature.id}.${command.id}`,
            {
              label: i18n._(command.label),
              run: () => command.run(room),
              ...bound(command.chord),
            },
          ] as const
          return [entry]
        }),
      ),
    ]),
  )
  return (
    <>
      <CommandPalette commands={commands} open={props.open} onOpenChange={props.onOpenChange} />
      {shortcuts ? null : <MuteHelpKey />}
      {features.map(({ id, keys: Keys }) =>
        Keys === undefined || !shortcuts ? null : <Keys key={id} Key={Key} />,
      )}
    </>
  )
}
