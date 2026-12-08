import { useLingui } from '@lingui/react'
import { msg } from '@lingui/core/macro'
import { CommandPalette, defineCommands, useHotkey } from 'basalt-ui/shell'
import { useEffect, useRef } from 'react'
import type { KeyProps } from './feature.ts'
import { useFeatures } from './registry.ts'
import type { RoomContextValue } from './room-context.tsx'

const OPEN_SETTINGS = msg`Open settings`

/** A feature's key that is no command (`RoomFeature.keys`); a held key does not repeat. */
function Key({ chord, onPress }: KeyProps) {
  useHotkey(chord, onPress, { ignoreInputs: true, requireReset: true })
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
      ['room.settings', { label: i18n._(OPEN_SETTINGS), run: () => room.openSettings() }],
      ...features.flatMap((feature) =>
        (feature.commands ?? []).map((command) => {
          const { enabled, chord } = command
          return [
            `${feature.id}.${command.id}`,
            {
              label: i18n._(command.label),
              run: () => command.run(room),
              ...(chord === undefined ? {} : { chord }),
              ...(enabled === undefined ? {} : { enabled: () => enabled(room) }),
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
