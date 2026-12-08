/**
 * What a feature of the room is (apps/room/AGENTS.md, Adding a feature): one directory under `src/features` whose
 * `feature.tsx` exports `feature`, and one line in `src/features/index.ts`. Everything a feature shows in the room is
 * declared here, so removing that line removes all of it. Every label is a message descriptor (`msg`), translated where
 * it is drawn; a component takes what it needs from `useRoomContext()`.
 */
import type { ClientStatus } from '@fpp/room-client'
import type { MessageDescriptor } from '@lingui/core'
import type { ComponentType } from 'react'
import type { RoomContextValue } from './room-context.tsx'

/** Where a header item sits in the bar: `invite` and `switcher` before the bar's own buttons, `menu` inside its menu, which stands below 700 px of room width only. */
export type HeaderSlot = 'invite' | 'switcher' | 'menu'

/** A part of the bar. A `menu` item renders menu entries (`MenuItem` from basalt-ui) and nothing else. */
export type HeaderItem = {
  readonly slot: HeaderSlot
  /** Lower first, within its slot. */
  readonly order: number
  readonly Item: ComponentType
}

/**
 * A panel: from 700 px of room width one of the rail's panels (shell/panel-rail), opened by its icon or, as the feedback
 * form is, from the bar's help button; below that a sheet opened from the bar's menu. The rail opens only the ids of
 * `RAIL_PANEL_IDS`.
 */
export type FeaturePanel = {
  readonly title: MessageDescriptor
  readonly order: number
  readonly Panel: ComponentType
}

/** A section of the one settings sheet, which opens over the table at every width. */
export type SettingsSection = {
  readonly title: MessageDescriptor
  readonly order: number
  readonly Section: ComponentType
}

/** A page of the room at `/room/<slug>/<path>`, drawn in place of the table inside the frame. */
export type FeatureRoute = {
  /** One path segment: lowercase letters, digits and dashes. */
  readonly path: string
  readonly Page: ComponentType
}

/**
 * A command: an entry of basalt-ui's `defineCommands`, listed in the command palette (Mod+K) and bound to its chord. A
 * key that is no command is the feature's `keys`, or `useHotkey` from `basalt-ui/shell` in a component that loads
 * after the first seat (the library is in the palette's chunk).
 */
export type FeatureCommand = {
  /** Unique within the feature; the palette's id is `<feature>.<id>`. */
  readonly id: string
  readonly label: MessageDescriptor
  readonly chord?: string
  readonly enabled?: (room: RoomContextValue) => boolean
  readonly run: (room: RoomContextValue) => void
}

/** One key bound to a handler, listed nowhere. */
export type KeyProps = {
  readonly chord: '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
  readonly onPress: () => void
}

/** What a feature's `keys` part is handed: the binder, which only the shell's palette may import. */
export type KeysProps = { readonly Key: ComponentType<KeyProps> }

export type RoomFeature = {
  /** The directory's name: its message catalogue is `packages/i18n/locales/<id>/`. */
  readonly id: string
  readonly header?: readonly HeaderItem[]
  readonly panel?: FeaturePanel
  readonly settings?: SettingsSection
  readonly route?: FeatureRoute
  /**
   * What the room shows in a connection status, in place of the shell's own screen. In `live`, `reconnecting` and
   * `draining` it sits above the table, which stays usable; in every other status it covers the table.
   */
  readonly screens?: Partial<Readonly<Record<ClientStatus, ComponentType>>>
  readonly commands?: readonly FeatureCommand[]
  /**
   * Keys that are no command, such as the digits of a typed value: a part that draws one `Key` per key, mounted with
   * the commands' chords. An open palette suspends them, and a text field keeps them.
   */
  readonly keys?: ComponentType<KeysProps>
  /** A strip under the table at every width: the round bar's place. */
  readonly dock?: { readonly order: number; readonly Dock: ComponentType }
  /** A part that draws nothing and lives as long as the room's frame, in every connection status. */
  readonly observer?: ComponentType
  /** What the table draws at its centre, such as the invitation while a person sits alone; the first one shown wins. */
  readonly center?: ComponentType
  /** Whether that centre has something to show now; without it, always. A table frames whatever it is handed. */
  readonly centerShown?: (room: RoomContextValue) => boolean
}

/** Identity, for the type: `export const feature = defineFeature({ id: 'topics', ... })`. */
export const defineFeature = (feature: RoomFeature): RoomFeature => feature
