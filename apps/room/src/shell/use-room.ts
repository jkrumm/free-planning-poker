import {
  INITIAL,
  type CommandResult,
  type RoomClient,
  type RoomClientState,
} from '@fpp/room-client'
import { cleanSeatName, type Command, type Fx } from '@fpp/room-core/types'
import { useState, useSyncExternalStore } from 'react'
import { type AppEnv, useAppEnv } from '../app-env.tsx'
import { createFunnel } from './funnel.ts'

/** How long after a reveal its decision is sent to Umami, so the funnel sees them in order. */
const DECISION_AFTER_REVEAL_MS = 300

export type UseRoom = {
  /** The room client this hook reads: a new number when the page moves to another room, the same through a rename. */
  readonly session: number
  readonly state: RoomClientState
  /** Whether an address is this very room's: its own, or one it had since the page opened. */
  readonly serves: (address: string) => boolean
  readonly send: (command: Command) => Promise<CommandResult>
  /** A reaction or a poke; `false` when it did not leave. */
  readonly sendFx: (fx: Fx) => boolean
  readonly submitCode: (code: string) => void
  readonly acceptNewRoom: () => void
  readonly rejoin: () => void
}

/** The password after `#`, written with `encodeURIComponent`; a broken escape is no password. */
function codeOf(fragment: string): string | undefined {
  if (fragment === '') return undefined
  try {
    return decodeURIComponent(fragment)
  } catch {
    return undefined
  }
}

/** Counts the stores made, so each has a number of its own. */
let stores = 0

/**
 * A room client that lives as long as somebody listens: the first subscriber opens it, the last one closes it. React
 * mounts, unmounts and mounts again in development; each round is one client, so no socket outlives its page.
 */
function roomStore(env: AppEnv, slug: string, typed?: string) {
  let client: RoomClient | null = null
  let listeners = 0
  let unwatch: (() => void) | null = null
  /** This tab's marks as sitting in the room, one per address it is known by (`AppEnv.tabs`). */
  const holds = new Map<string, () => void>()
  const funnel = createFunnel(
    (run) => void env.ports.timers.setTimeout(run, DECISION_AFTER_REVEAL_MS),
  )
  const open = (): RoomClient => {
    const code = typed ?? codeOf(env.hash())
    return env.createClient({
      slug,
      profile: () => {
        const stored = env.store.profile.get() ?? { name: slug, avatar: env.newAvatar() }
        // A name this device kept before the name rules is cleaned to one the server takes (room-core, names.ts).
        return { ...stored, name: cleanSeatName(stored.name) || 'Guest' }
      },
      ports: env.ports,
      origin: env.origin,
      build: 'room',
      ...(code === undefined ? {} : { code }),
    })
  }
  /** The address this store opened, and every primary address its room has named since. */
  const addresses = new Set([slug])
  const note = () => {
    const primary = client?.state.getSnapshot().view?.room.slug
    if (primary !== undefined) addresses.add(primary)
    // Another tab asks by the address its page stands at, which may be the old one or the new one.
    if (client !== null)
      for (const address of addresses)
        if (!holds.has(address)) holds.set(address, env.tabs.hold(address))
  }
  stores += 1
  return {
    env,
    session: stores,
    /**
     * Whether this store is the one for that address. A former primary counts: the page still stands at it while the
     * room has already named the next one.
     */
    serves: (address: string) => addresses.has(address),
    subscribe: (listener: () => void) => {
      if (client === null) {
        const opened = open()
        client = opened
        unwatch = opened.state.subscribe(() => {
          note()
          funnel.view(opened.state.getSnapshot().view)
        })
        note()
        funnel.view(opened.state.getSnapshot().view)
      }
      listeners += 1
      const off = client.state.subscribe(listener)
      return () => {
        off()
        listeners -= 1
        if (listeners > 0) return
        unwatch?.()
        unwatch = null
        for (const release of holds.values()) release()
        holds.clear()
        client?.dispose()
        client = null
      }
    },
    getSnapshot: (): RoomClientState => client?.state.getSnapshot() ?? INITIAL,
    send: async (command: Command): Promise<CommandResult> => {
      if (client === null) return { ok: false, reason: 'offline' }
      const result = await client.send(command)
      funnel.command(command, result.ok)
      return result
    },
    sendFx: (fx: Fx) => client?.sendFx(fx) ?? false,
    submitCode: (code: string) => client?.submitCode(code),
    acceptNewRoom: () => client?.acceptNewRoom(),
    rejoin: () => client?.rejoin(),
  }
}

/**
 * The one hook that binds `@fpp/room-client`: the seat's view, its connection, and the commands. A change of the
 * page's address to the room's new primary one keeps the client, so nobody leaves the table when a name is booked.
 */
export function useRoom(
  slug: string,
  /** The password typed before the seat, for the first address alone; else the link's own is tried. */
  code?: string,
): UseRoom {
  const env = useAppEnv()
  const [held, setHeld] = useState(() => roomStore(env, slug, code))
  const store = held.env === env && held.serves(slug) ? held : roomStore(env, slug)
  if (store !== held) setHeld(store)
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  return {
    session: store.session,
    state,
    serves: store.serves,
    send: store.send,
    sendFx: store.sendFx,
    submitCode: store.submitCode,
    acceptNewRoom: store.acceptNewRoom,
    rejoin: store.rejoin,
  }
}
