import type { ClientPorts, LocalStore, RoomClient, RoomClientOptions } from '@fpp/room-client'
import type { Language } from '@fpp/i18n'
import type { BrowserTelemetry } from '@fpp/telemetry/reporter'
import { createContext, useContext } from 'react'

/** What `fetch` returns of a response, as far as this app reads one. */
export type HttpResponse = {
  readonly status: number
  json(): Promise<unknown>
  text(): Promise<string>
}

/**
 * Everything the app takes from its surroundings, parsed once where the page starts (`main.tsx`) and passed down
 * (docs/v9/ENGINEERING.md, Files and names): a test hands in the simulator's sockets and a fake clock instead.
 */
export type AppEnv = {
  /** The room client's ports: WebSocket, storage, timers, window signals, random, the address lookup. */
  readonly ports: ClientPorts
  readonly store: LocalStore
  /** False where the browser keeps nothing of this page: a reload loses the seat (device-storage.ts). */
  readonly keepsStorage: boolean
  /** `createRoomClient` in the page; the interface harness (test/ui) hands in one that holds a fixed state. */
  readonly createClient: (options: RoomClientOptions) => RoomClient
  /** `scheme://host[:port]` of the page: the socket and the API are on it (invariant 1). */
  readonly origin: string
  readonly fetch: (
    url: string,
    init?: {
      readonly method: string
      readonly headers?: Record<string, string>
      readonly body?: string
    },
  ) => Promise<HttpResponse>
  /** The address bar's fragment, without the `#`: where an invite link carries the password. */
  readonly hash: () => string
  /** Calls the listener when the fragment alone changes, as when an invite link is pasted; returns the unsubscribe. */
  readonly watchHash: (listener: () => void) => () => void
  /** Hands the browser a text as a file to save; the person's browser decides where it goes. */
  readonly download: (file: {
    readonly name: string
    readonly type: string
    readonly text: string
  }) => void
  /** Writes the text to the clipboard; false where the browser refuses it. */
  readonly copy: (text: string) => Promise<boolean>
  /** The system's share sheet, `null` where the device has none; it rejects when the person closes it. */
  readonly share: ((data: { readonly url: string }) => Promise<void>) | null
  /** Loads a language's catalogues and makes it the active one. */
  readonly activate: (language: Language) => Promise<void>
  /** Whether the system asks for the dark scheme now; read at render, so a theme of `system` resolves for the table. */
  readonly prefersDark: () => boolean
  /** Whether the system asks for reduced motion now. */
  readonly prefersReducedMotion: () => boolean
  /** Whether this is a phone held on its side: landscape and no higher than 430 px. */
  readonly shortLandscape: () => boolean
  /** Whether the main pointer is coarse, a finger: a phone or a tablet (`(pointer: coarse)`). */
  readonly coarsePointer: () => boolean
  /** The window's width in px: it turns before the room's box is measured again, and the box is never wider. */
  readonly windowWidth: () => number
  /** Calls the listener when the system's scheme or motion preference or the window's size changes; returns the unsubscribe. */
  readonly watchSystem: (listener: () => void) => () => void
  /**
   * The tabs of this origin that sit in a room (docs/v9/ARCHITECTURE.md, Tabs share one seat): a seat's leave ends it for
   * every tab, so Home asks first whether another tab still holds it.
   */
  readonly tabs: {
    /** Marks this tab as sitting in the room at `slug` until the returned release is called. */
    readonly hold: (slug: string) => () => void
    /** Whether a tab other than this one sits in that room. */
    readonly elsewhere: (slug: string) => Promise<boolean>
  }
  /** A seed for a new seat's avatar. */
  readonly newAvatar: () => string
  readonly reload: () => void
  /** Errors and connection state, sent to `/api/otel` (docs/v9/ARCHITECTURE.md, Measurement). */
  readonly telemetry: BrowserTelemetry
}

const AppEnvContext = createContext<AppEnv | null>(null)

export const AppEnvProvider = AppEnvContext.Provider

export function useAppEnv(): AppEnv {
  const env = useContext(AppEnvContext)
  if (env === null) throw new Error('the app has no environment: wrap it in AppEnvProvider')
  return env
}
