import type { Prefs, RoomClientState } from '@fpp/room-client'
import type { Command, Seat, View } from '@fpp/room-core/types'
import { createContext, useContext } from 'react'
import type { UseRoom } from './use-room.ts'
import type { RoundEnds } from './use-round-before.ts'

/** The room container's width class (docs/v9/UX.md, Layout by size): 1100 px and more, 700 to 1099 px, under 700 px. */
export type RoomLayout = 'wide' | 'regular' | 'narrow'

/**
 * What the felt on screen offers of the round's steps, so the round bar does not offer it a second time: the reveal,
 * and after it vote again and the next topic. A phone's frame and the bar's own host say nothing here.
 */
export type FeltSteps = { readonly reveal: boolean; readonly next: boolean }

export const NO_FELT_STEPS: FeltSteps = { reveal: false, next: false }

/**
 * Takes a command over before it leaves, wherever it came from (a button, a key, the table's intent): `true` means the
 * gate answers for it, and `send` sends it after all.
 */
export type CommandGate = (command: Command, send: () => Promise<void>) => boolean

/** The step a passing line offers, as a button in it: taking it ends the line. */
export type NoticeAction = { readonly label: string; readonly run: () => void }

/** What the shell gives every feature: the room, the own seat, the device's preferences and the live region. */
export type RoomContextValue = {
  /**
   * The address the page stands at: the one it was opened at, and the room's primary one once the address bar follows
   * it. The room client keeps the address it opened.
   */
  readonly slug: string
  /** What the room is called: its display name, else its address. */
  readonly title: string
  readonly state: RoomClientState
  /** What this seat sees; `null` until the room has sent it. */
  readonly view: View | null
  readonly self: Seat | undefined
  /** What the topic's round before this one ran from and to (use-round-before.ts); no page shows it before the reveal. */
  readonly roundBefore: RoundEnds | null
  /** The room client: `submitCode`, `acceptNewRoom`, `rejoin`, and `send` with its answer. */
  readonly room: UseRoom
  /** Sends a command; a refusal or an offline send shows the shell's notice. */
  readonly run: (command: Command) => Promise<void>
  /**
   * Leaves the room for another one, or for the room list (`null`): gives the seat up, unless another tab of this device
   * still holds it, then moves the page. `null` where there is no live seat to give up, and the way out is the plain link.
   */
  readonly leaveFor: ((to: string | null) => Promise<void>) | null
  /** Registers a gate in front of `run` and returns its removal; an effect's job. */
  readonly addGate: (gate: CommandGate) => () => void
  /** Shows a passing line above the table, with the one step it offers if any, and says the line in the live region. */
  readonly showNotice: (text: string, action?: NoticeAction) => void
  readonly prefs: Prefs
  readonly setPrefs: (change: Partial<Prefs>) => void
  /**
   * Says a line in the live region (docs/v9/UX.md, Accessibility): progress and the result, never anything that hints
   * at a vote before the reveal.
   */
  readonly announce: (text: string) => void
  readonly layout: RoomLayout
  readonly feltSteps: FeltSteps
  /** The table's stage says what its felt offers (table-stage.tsx). */
  readonly setFeltSteps: (steps: FeltSteps) => void
  /**
   * The table's stage hands the shell the head of its round's column (table-stage.tsx), where the features' docks (the
   * round's bar) stand over the result card; `null` while no stage is on the page, and the docks stand after it.
   */
  readonly setRoundColumn: (column: HTMLElement | null) => void
  /** Opens the settings: the rail's Settings panel from 700 px of room width, the settings sheet below. */
  readonly openSettings: () => void
  /** Opens a panel by its id (rail-icons.ts): in the rail from 700 px, as a sheet below. */
  readonly openPanel: (id: string) => void
  /** Closes the open panel, or the panel's or the settings' sheet. */
  readonly closePanel: () => void
  /** Whether the table has been on screen: what lies over it is mounted from then. */
  readonly drawn: boolean
  readonly contentDrawn: () => void
}

/**
 * The place in the phone frame's bottom dock that the table's hand goes to (table-stage.tsx): `undefined` where there is
 * no phone frame, `null` until the dock is on the page.
 */
const DockSlot = createContext<HTMLElement | null | undefined>(undefined)

export const DockSlotProvider = DockSlot.Provider

export const useDockSlot = (): HTMLElement | null | undefined => useContext(DockSlot)

const RoomContext = createContext<RoomContextValue | null>(null)

export const RoomContextProvider = RoomContext.Provider

export function useRoomContext(): RoomContextValue {
  const room = useContext(RoomContext)
  if (room === null) throw new Error('a room feature renders outside the room shell')
  return room
}
