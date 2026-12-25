/* oxlint-disable unicorn/prefer-add-event-listener -- one handler per socket, replaced or removed with the socket; a stale socket's events are ignored by its generation */
/**
 * The room client (docs/v9/ARCHITECTURE.md, Client): one object per room that holds the connection, the seat's view,
 * the commands still waiting for an answer, and the seat's secret. It touches the world only through its ports.
 * The figures `connection.svg` and `entry.svg` are this file as a picture.
 */
import { currentRound, evolveView, withOwnVote } from '@fpp/room-core/view'
import {
  CLOSE_CODES,
  findCard,
  FX_TYPES,
  isRecord,
  LIMITS,
  parsePauseReason,
  parseSlug,
  PROTOCOL_VERSION,
  type Command,
  type Event,
  type Fx,
  type HelloFrame,
  type NackReason,
  type RoundId,
  type SeatIndex,
  type ServerFrame,
  type Slug,
  type View,
} from '@fpp/room-core/types'
import { backoffDelay, drainDelay, WAITS } from './backoff.ts'
import type { ClientPorts, LockPort, RoomLookup, SocketLike } from './ports.ts'
import { createLocalStore, randomId, type Profile } from './storage.ts'
import { newTraceparent } from './traceparent.ts'

export type ClientStatus =
  | 'connecting'
  | 'locked'
  | 'changed-hands'
  | 'live'
  | 'reconnecting'
  | 'draining'
  | 'reload-required'
  | 'kicked'
  | 'gone'
  | 'no-room'

export type PendingCommand = {
  readonly id: string
  readonly command: Command
  readonly sentAt: number
  /** The W3C trace context the command's frame carries, the same on every send of the entry. */
  readonly traceparent: string
}

/** How long a received effect stays in the state before it is dropped. */
export const EFFECT_TTL_MS = 4_000
/** The most effects held at once: a full table throwing in the same instant. */
const EFFECTS_MAX = 50

/** A short-lived effect as it arrived (`fx` frame): never part of the view, never stored. */
export type RoomEffect = Fx & {
  /** Unique for the life of the client. */
  readonly id: string
  /** The seat that sent it, this one included. */
  readonly from: SeatIndex
  /** When it arrived, on the client's clock. */
  readonly at: number
}

/**
 * A nack's reason, or why no answer will come: `offline` (not connected, not worth queueing) or `lost` (its seat or
 * connection ended first). `unsent`: a vote or clear the client dropped before any socket carried it, so nothing was
 * refused and the room never saw it.
 */
export type CommandResult =
  | { readonly ok: true; readonly unsent?: true }
  | { readonly ok: false; readonly reason: NackReason | 'offline' | 'lost' }

export type RoomClientState = {
  readonly status: ClientStatus
  /** The seat's view; stays as it was while the connection is lost, `null` before the first welcome. */
  readonly view: View | null
  /** The room's `seq` this view is at; `0` before the first welcome. */
  readonly seq: number
  /** Commands sent and not answered, oldest first. */
  readonly pending: readonly PendingCommand[]
  /** The seat's own card as the interface shows it, before the view holds it: a vote sent, or one acknowledged whose event is still on its way. The only optimism there is. */
  readonly ownVote: {
    readonly round: RoundId
    readonly card: string
    readonly pending: boolean
    /**
     * Pending, and nobody else can have seen it: the line is not live, or no answer came for `WAITS.unsentAfterMs`. The
     * interface shows it as waiting and counts it for nobody.
     */
    readonly unsent: boolean
  } | null
  /** The code of the last close, `null` before any. */
  readonly closeCode: number | null
  /** The build the server named in its last `welcome`, `null` before any. */
  readonly build: string | null
  /** In status `connecting`: the room has not answered for `WAITS.slowAfterMs`. */
  readonly slow: boolean
  /** In status `locked`: a code was sent and refused (as against none held). */
  readonly codeRefused: boolean
  /** In status `locked`: until when, on the client's clock, the room takes no password after too many wrong ones. */
  readonly pausedUntil: number | null
  /** When the last `welcome` arrived, on the client's clock, `null` before any. */
  readonly welcomedAt: number | null
  /** Milliseconds to add to the client's clock to read the server's: from the last `welcome`, `0` before any. */
  readonly clockOffset: number
  /** In status `changed-hands`: when this device remembers the room as created, and when the address's room was. */
  readonly changedHands: { readonly remembered: number; readonly found: number } | null
  /** The seats the room removed since the last `welcome`: the view alone does not say why a seat is gone. */
  readonly kickedSeats: readonly SeatIndex[]
  /** Reactions and pokes of the last `EFFECT_TTL_MS`, oldest first. */
  readonly effects: readonly RoomEffect[]
}

export type RoomClientOptions = {
  /** The address from the URL: a number or a name. One that is neither ends in `no-room` without a socket. */
  readonly slug: string
  /** Name and avatar seed for a new seat; a function is read at each `hello`, so a rename is used by a later join. */
  readonly profile: Profile | (() => Profile)
  readonly ports: ClientPorts
  /** The origin of the server, as in `https://free-planning-poker.com`; the socket is at `/api/ws/<slug>` on it. */
  readonly origin: string
  /** The access code from the link's fragment, decoded. */
  readonly code?: string
  /** The build, sent in `hello`. */
  readonly build?: string
}

export type RoomClient = {
  readonly state: {
    /** For `useSyncExternalStore`: the listener runs after every change of the state. */
    readonly subscribe: (listener: () => void) => () => void
    /** The same object until the state changes. */
    readonly getSnapshot: () => RoomClientState
  }
  /**
   * Sends a command. A vote or a clear waits for a lost connection and is sent after the resume, unless a later one of
   * its round replaced it or the room already holds what it asks for; anything else is refused with `offline`.
   */
  readonly send: (command: Command) => Promise<CommandResult>
  /**
   * Sends a reaction or a poke, which nobody answers. `false` when it did not leave: no connection, or the seat's last
   * one is under 2 s old (the room would drop it).
   */
  readonly sendFx: (fx: Fx) => boolean
  /** In status `locked`: connects again with this code. */
  readonly submitCode: (code: string) => void
  /** In status `changed-hands`: takes the address's room as a new one, forgetting the old one's password, and joins it. */
  readonly acceptNewRoom: () => void
  /** In status `kicked` or `gone`: asks for a new seat. In `no-room`: joins the room made at this address since. */
  readonly rejoin: () => void
  /** Closes the socket and every timer; nothing runs afterwards. */
  readonly dispose: () => void
}

type Entry = {
  readonly id: string
  readonly command: Command
  readonly sentAt: number
  readonly traceparent: string
  readonly resolve: (result: CommandResult) => void
  /** A socket has been handed the frame: the room may have it, so it goes again with its id. */
  carried: boolean
}

type CodeSource = 'link' | 'recent' | 'typed'

/** The state before the first welcome, and what a page shows before it has a client. */
export const INITIAL: RoomClientState = {
  status: 'connecting',
  view: null,
  seq: 0,
  pending: [],
  ownVote: null,
  closeCode: null,
  build: null,
  welcomedAt: null,
  kickedSeats: [],
  clockOffset: 0,
  slow: false,
  codeRefused: false,
  pausedUntil: null,
  changedHands: null,
  effects: [],
}

type VoteCommand = Extract<Command, { type: 'poker.vote' | 'poker.clearVote' }>

const isVoteKind = (command: Command): command is VoteCommand =>
  command.type === 'poker.vote' || command.type === 'poker.clearVote'

export function createRoomClient(options: RoomClientOptions): RoomClient {
  const { ports } = options
  const { timers } = ports
  const build = options.build ?? 'dev'
  const slug: Slug | undefined = parseSlug(options.slug)
  const store = createLocalStore({ storage: ports.storage, now: timers.now, random: ports.random })
  const device = store.deviceId()
  const session = randomId(ports.random, 8)
  const profileNow = (): Profile =>
    typeof options.profile === 'function' ? options.profile() : options.profile
  const socketUrl = `${options.origin.replace(/^http/, 'ws')}/api/ws/${slug ?? ''}`

  const listeners = new Set<() => void>()
  let state: RoomClientState = INITIAL
  /** What subscribers last heard of: `state`, but for the events still waiting for the rest of their command. */
  let published: RoomClientState = INITIAL
  let publishTimer: unknown = null
  /** When the first event not yet published arrived. */
  let unpublishedSince = 0
  let disposed = false
  /** No socket is wanted until somebody decides (a code, a new room, a new seat) or for good (a terminal status). */
  let halted = false
  /** The lookup has been answered or skipped: from here on a socket may open. */
  let started = false

  let socket: SocketLike | null = null
  let generation = 0
  let welcomed = false
  let heard = 0
  /** When the socket's `hello` went out: one end of the round trip its `welcome` closes. */
  let helloAt = 0
  /** The seat is leaving of its own accord, here or in another tab: the 1000 that follows is no loss. */
  let leaving = false
  let sentToken: string | null = null
  let sentCode: string | undefined
  /** Gives back the lock of a first `hello`, or ends the wait for it. */
  let unlock: (() => void) | null = null

  let token: string | null = slug === undefined ? null : store.seat.get(slug)
  let lastSeq = 0
  let attempt = 0
  let counter = 0
  let effectCounter = 0
  let lastFx: number | null = null
  /** The expiry of each effect held, by its id: a cut effect's expiry is cleared with it. */
  const effectTimers = new Map<string, unknown>()
  let latestVote: string | null = null
  /**
   * The latest vote or clear not yet acknowledged: `card` is the label voted, `null` for a clear, and `since` when the
   * oldest one still waiting was made, so that another card never starts its wait over.
   */
  let pendingVote: {
    readonly round: RoundId
    readonly card: string | null
    readonly since: number
  } | null = null
  /**
   * The own vote the server holds, as far as this tab knows, and nobody cleared. `sent` marks one this tab sent: it
   * alone asserts it again when a welcome of the same round lacks it without saying it was taken back. A tab that only
   * learnt a card never sends it.
   */
  let confirmed: {
    readonly round: RoundId
    readonly card: string
    readonly sent: boolean
  } | null = null
  let knownCreatedAt: number | null = null
  let found: Extract<RoomLookup, { kind: 'room' }> | null = null

  let code: string | undefined = options.code
  let codeSource: CodeSource = 'link'
  if (code === undefined && slug !== undefined) {
    code = store.recent.get(slug)?.code ?? undefined
    codeSource = 'recent'
  }

  const pending = new Map<string, Entry>()
  /** Runs while the page is hidden and has not yet been so for the whole wait. */
  let awayTimer: unknown = null
  /** The page has been hidden for the whole wait, and still is. */
  let hiddenLong = false
  /** This socket said away: a new one starts as not away. */
  let saidAway = false
  let reconnectTimer: unknown = null
  let lossTimer: unknown = null
  let stableTimer: unknown = null
  let connectTimer: unknown = null
  let slowTimer: unknown = null
  let unsentTimer: unknown = null
  let pingTimer: unknown = null
  let pongTimer: unknown = null

  const clear = (handle: unknown) => {
    if (handle !== null) timers.clearTimeout(handle)
  }

  /** When the waiting vote's answer is overdue: a welcome sends it again, so its wait starts anew there. */
  const unsentAt = (since: number, welcomedAt: number | null) =>
    Math.max(since, welcomedAt ?? 0) + WAITS.unsentAfterMs

  function ownVoteOf(next: RoomClientState): RoomClientState['ownVote'] {
    const { view } = next
    if (pendingVote !== null)
      return pendingVote.card === null
        ? null
        : {
            round: pendingVote.round,
            card: pendingVote.card,
            pending: true,
            unsent:
              next.status !== 'live' ||
              timers.now() >= unsentAt(pendingVote.since, next.welcomedAt),
          }
    if (confirmed === null || view === null) return null
    const round = currentRound(view)
    if (round.id !== confirmed.round || round.state !== 'voting') return null
    return { round: round.id, card: confirmed.card, pending: false, unsent: false }
  }

  function apply(change: Partial<RoomClientState>) {
    state = { ...state, ...change }
    state = { ...state, ownVote: ownVoteOf(state) }
  }

  function publish() {
    clear(publishTimer)
    publishTimer = null
    published = state
    for (const listener of Array.from(listeners)) listener()
  }

  /** A change that is whole by itself: subscribers hear it now, with any event still waiting. */
  function set(change: Partial<RoomClientState>) {
    apply(change)
    publish()
  }

  /**
   * A change one event made. A command's events come one frame each, so it is published once no other follows: a
   * screen never shows half of a command.
   */
  function setFromEvent(change: Partial<RoomClientState>) {
    apply(change)
    const now = timers.now()
    if (publishTimer === null) unpublishedSince = now
    clear(publishTimer)
    const latest = unpublishedSince + WAITS.notifyWithinMs - now
    publishTimer = timers.setTimeout(publish, Math.max(0, Math.min(WAITS.notifyQuietMs, latest)))
  }

  function publishPending() {
    const entries = Array.from(pending.values())
    pendingVote = null
    const since = entries.find(({ command }) => isVoteKind(command))?.sentAt ?? 0
    for (const { command } of entries) {
      if (command.type === 'poker.vote')
        pendingVote = { round: command.payload.round, card: command.payload.card, since }
      else if (command.type === 'poker.clearVote')
        pendingVote = { round: command.payload.round, card: null, since }
    }
    clear(unsentTimer)
    unsentTimer = null
    const wait = unsentAt(since, state.welcomedAt) - timers.now()
    if (pendingVote !== null && wait > 0) unsentTimer = timers.setTimeout(() => set({}), wait)
    set({
      pending: entries.map(({ id, command, sentAt, traceparent }) => ({
        id,
        command,
        sentAt,
        traceparent,
      })),
    })
  }

  function failPending(reason: 'offline' | 'lost') {
    if (pending.size === 0) return
    const entries = Array.from(pending.values())
    pending.clear()
    latestVote = null
    publishPending()
    for (const entry of entries) entry.resolve({ ok: false, reason })
  }

  // The seat's secret and the list of rooms.

  function forgetSeat() {
    const forgotten = token
    token = null
    confirmed = null
    lastSeq = 0
    set({ clockOffset: 0 })
    for (const address of [slug, state.view?.room.slug]) {
      // Another tab of this seat may already have stored the next one: only the forgotten token is cleared.
      if (address !== undefined && store.seat.get(address) === forgotten) store.seat.clear(address)
    }
    failPending('lost')
  }

  /**
   * The password of the room as it is now, for the next `hello` without a token: a locked room shows it to every
   * seat, an open one has none.
   */
  function takeCode(room: View['room']) {
    if (room.access !== 'locked') code = undefined
    else if (typeof room.code === 'string') {
      code = room.code
      codeSource = 'recent'
    }
  }

  function remember(view: View, former?: Slug) {
    if (slug === undefined) return
    takeCode(view.room)
    const address = view.room.slug
    const existing =
      store.recent.get(slug) ??
      (former === undefined ? undefined : store.recent.get(former)) ??
      store.recent.get(address)
    const locked = view.room.access === 'locked'
    store.recent.upsert({
      slug: address,
      name: view.room.name,
      createdAt: knownCreatedAt ?? existing?.createdAt ?? null,
      code: locked ? (view.room.code ?? sentCode ?? existing?.code ?? null) : null,
      pinned: existing?.pinned ?? false,
      visitedAt: timers.now(),
    })
    if (address !== slug) store.recent.remove(slug)
    if (former !== undefined && former !== address) store.recent.remove(former)
    if (token !== null) {
      store.seat.set(slug, token)
      store.seat.set(address, token)
    }
  }

  // The socket.

  function releaseLock() {
    const release = unlock
    unlock = null
    release?.()
  }

  function closeSocket() {
    const old = socket
    socket = null
    generation += 1
    welcomed = false
    clear(connectTimer)
    clear(pingTimer)
    clear(pongTimer)
    connectTimer = null
    pingTimer = null
    pongTimer = null
    releaseLock()
    if (old === null) return
    old.onopen = null
    old.onmessage = null
    old.onclose = null
    old.onerror = null
    try {
      old.close(1000)
    } catch {
      // Already closed.
    }
  }

  function hello(): HelloFrame {
    const { name, avatar } = profileNow()
    return {
      frame: 'hello',
      v: PROTOCOL_VERSION,
      build,
      name,
      avatar,
      device,
      ...(token === null ? {} : { seatToken: token, ...(state.view === null ? {} : { lastSeq }) }),
      ...(sentCode === undefined ? {} : { code: sentCode }),
    }
  }

  function transmit(frame: object) {
    try {
      socket?.send(JSON.stringify(frame))
    } catch {
      // A socket that cannot send is about to close; the close ends the wait.
    }
  }

  function openSocket() {
    if (disposed || halted || !started || slug === undefined) return
    clear(reconnectTimer)
    reconnectTimer = null
    closeSocket()
    if (token === null && ports.lock !== undefined) return connectLocked(ports.lock, slug)
    connect()
  }

  /**
   * The first `hello` of a device that has no seat yet, one tab at a time: the next one finds the token the first was
   * given and resumes that seat instead of taking a second. A wait that lasts ends unguarded.
   */
  function connectLocked(lock: LockPort, address: Slug) {
    const mine = generation
    const abort = new AbortController()
    const held = Promise.withResolvers<void>()
    let granted = false
    const giveUp = timers.setTimeout(() => abort.abort(), WAITS.connectTimeoutMs)
    unlock = () => {
      timers.clearTimeout(giveUp)
      if (granted) held.resolve()
      else abort.abort()
    }
    lock(`fpp:v9:seat:${address}`, { signal: abort.signal }, () => {
      if (mine !== generation) return Promise.resolve()
      granted = true
      timers.clearTimeout(giveUp)
      token = store.seat.get(address)
      connect()
      return held.promise
    }).catch(() => {
      // The wait was given up, or the browser refused the lock.
      if (granted || mine !== generation) return
      unlock = null
      connect()
    })
  }

  function connect() {
    const mine = generation
    sentToken = token
    // A hello with a token resumes its seat and carries no code: one the room replaced is never sent again.
    sentCode = token === null ? code : undefined
    let ws: SocketLike
    try {
      ws = new ports.WebSocket(socketUrl)
    } catch {
      releaseLock()
      return scheduleReconnect(backoffDelay(attempt++, ports.random))
    }
    socket = ws
    connectTimer = timers.setTimeout(() => {
      if (mine === generation && !welcomed) dropped()
    }, WAITS.connectTimeoutMs)
    ws.onopen = () => {
      if (mine !== generation) return
      heard = timers.now()
      helloAt = heard
      transmit(hello())
    }
    ws.onmessage = (message) => {
      if (mine !== generation) return
      heard = timers.now()
      clear(pongTimer)
      pongTimer = null
      if (typeof message.data === 'string') receive(message.data)
    }
    ws.onclose = (closing) => {
      if (mine !== generation) return
      closed(closing.code, closing.reason)
    }
    ws.onerror = null
  }

  /** Pings the welcomed socket and gives it up when nothing at all comes back in time. */
  function schedulePing(mine: number) {
    pingTimer = timers.setTimeout(() => {
      if (mine !== generation) return
      transmit({ frame: 'ping' })
      pongTimer = timers.setTimeout(() => {
        if (mine === generation) dropped()
      }, WAITS.pongWithinMs)
      schedulePing(mine)
    }, WAITS.pingEveryMs)
  }

  /** The socket is given up without a close frame: no welcome, no sign of life, a gap in `seq`. */
  function dropped() {
    closeSocket()
    closed(1006)
  }

  function scheduleReconnect(delay: number) {
    if (disposed || halted) return
    clear(reconnectTimer)
    reconnectTimer = timers.setTimeout(() => {
      reconnectTimer = null
      openSocket()
    }, delay)
  }

  /** Shows `reconnecting` only when the loss has lasted. */
  function startLossTimer() {
    if (lossTimer !== null || state.view === null) return
    lossTimer = timers.setTimeout(showLoss, WAITS.reconnectingAfterMs)
  }

  /** The grace is over: the loss is one the person can see. */
  function showLoss() {
    clear(lossTimer)
    lossTimer = null
    if (state.status === 'live' || state.status === 'draining') set({ status: 'reconnecting' })
  }

  function startSlowTimer() {
    clear(slowTimer)
    slowTimer = timers.setTimeout(() => {
      slowTimer = null
      if (state.status === 'connecting') set({ slow: true })
    }, WAITS.slowAfterMs)
  }

  function stop(status: ClientStatus) {
    halted = true
    clear(slowTimer)
    slowTimer = null
    clear(reconnectTimer)
    clear(lossTimer)
    clear(stableTimer)
    reconnectTimer = null
    lossTimer = null
    stableTimer = null
    failPending('lost')
    set({ status, slow: false })
  }

  /** The password this device holds for the room now: another tab may have written it. */
  function storedCode(): string | undefined {
    const primary = state.view?.room.slug
    const entry =
      (slug === undefined ? undefined : store.recent.get(slug)) ??
      (primary === undefined ? undefined : store.recent.get(primary))
    return entry?.code ?? undefined
  }

  function closed(closeCode: number, reason = '') {
    const sawSeat = sentToken !== null || welcomed
    closeSocket()
    clear(stableTimer)
    stableTimer = null
    set({ closeCode })
    // A proxy or a deploy closes with 1000 too: only the seat's own leave makes it final, else it is a lost connection.
    if (closeCode === 1000 && leaving) {
      forgetSeat()
      return stop('gone')
    }
    switch (closeCode) {
      case CLOSE_CODES.version_unsupported:
        return stop('reload-required')
      case CLOSE_CODES.kicked:
        forgetSeat()
        return stop('kicked')
      case CLOSE_CODES.expired:
        // A token the room does not know: sit down again, with the table still shown until the new welcome. A first
        // hello refused the same way means no live room.
        if (!sawSeat) return stop('no-room')
        forgetSeat()
        startLossTimer()
        return openSocket()
      case CLOSE_CODES.access_required: {
        const pause = parsePauseReason(reason)
        // During a pause nothing says the password was wrong: a remembered one is kept for after it. After a seat,
        // the server compared none.
        const refused = !sawSeat && pause === null && sentCode !== undefined
        // A link's or a remembered password gives way to another one the device holds by now: a newer one, or the
        // one that opened this room before.
        const fromDevice = refused && codeSource !== 'typed'
        const newer = fromDevice ? storedCode() : undefined
        if (newer !== undefined && newer !== sentCode) {
          code = newer
          codeSource = 'recent'
          set({ view: null })
          return openSocket()
        }
        // After a seat, this is a reseat: the password was replaced and what is held or stored is the old one.
        const stale = sawSeat || fromDevice
        // A page just opened on a link whose password is known to differ from the remembered one: the link is newer
        // than the seat. With nothing remembered under this address, it may as well be the replaced one.
        const remembered = slug === undefined ? undefined : store.recent.get(slug)?.code
        const newerLink =
          sawSeat &&
          state.view === null &&
          codeSource === 'link' &&
          code !== undefined &&
          typeof remembered === 'string' &&
          code !== remembered
        if (stale && slug !== undefined) {
          store.recent.update(slug, { code: null })
          const primary = state.view?.room.slug
          if (primary !== undefined) store.recent.update(primary, { code: null })
        }
        if (sawSeat) forgetSeat()
        // No table behind a locked door, one kept over a 4004 included.
        set({ view: null })
        if (newerLink) return openSocket()
        code = undefined
        set({
          codeRefused: refused,
          pausedUntil: pause === null ? null : timers.now() + pause * 1000,
        })
        return stop('locked')
      }
      case CLOSE_CODES.draining:
        startLossTimer()
        set({ status: state.status === 'live' ? 'draining' : state.status })
        return scheduleReconnect(drainDelay(ports.random))
      default:
        startLossTimer()
        return scheduleReconnect(backoffDelay(attempt++, ports.random))
    }
  }

  // Frames from the server.

  function receive(text: string) {
    let raw: unknown
    try {
      raw = JSON.parse(text)
    } catch {
      return
    }
    if (!isRecord(raw)) return
    const frame = raw as ServerFrame
    switch (frame.frame) {
      case 'welcome':
        return isRecord(frame.view) && typeof frame.seatToken === 'string'
          ? welcome(frame)
          : undefined
      case 'evt':
        return typeof frame.seq === 'number' && typeof frame.type === 'string'
          ? applyEvent(frame)
          : undefined
      case 'own':
        return typeof frame.round === 'string' &&
          (typeof frame.card === 'string' || frame.card === null)
          ? held(frame.round, frame.card)
          : undefined
      case 'ack':
        return answer(frame.id, { ok: true })
      case 'nack':
        return answer(frame.id, { ok: false, reason: frame.reason })
      case 'ping':
        return transmit({ frame: 'pong' })
      case 'fx':
        return arrived(frame)
      default:
        return
    }
  }

  /** An effect of any seat. A type this build does not know, or a frame without its sender, is ignored. */
  function arrived(frame: Extract<ServerFrame, { frame: 'fx' }>) {
    const { seat: from, type, payload } = frame
    if (typeof from !== 'number' || !isRecord(payload)) return
    if (!(FX_TYPES as readonly string[]).includes(type)) return
    effectCounter += 1
    const id = `${session}-fx-${effectCounter}`
    const effect = { type, payload, id, from, at: timers.now() } as RoomEffect
    const all = [...state.effects, effect]
    for (const cut of all.slice(0, -EFFECTS_MAX)) {
      const handle = effectTimers.get(cut.id)
      if (handle !== undefined) clear(handle)
      effectTimers.delete(cut.id)
    }
    effectTimers.set(
      id,
      timers.setTimeout(() => {
        effectTimers.delete(id)
        set({ effects: state.effects.filter((held) => held.id !== id) })
      }, EFFECT_TTL_MS),
    )
    set({ effects: all.slice(-EFFECTS_MAX) })
  }

  function welcome(frame: Extract<ServerFrame, { frame: 'welcome' }>) {
    if (state.status === 'locked' || halted) return
    welcomed = true
    // The seat is here: whatever leave was under way did not happen.
    leaving = false
    clear(connectTimer)
    connectTimer = null
    clear(slowTimer)
    slowTimer = null
    if (pingTimer === null) schedulePing(generation)
    clear(lossTimer)
    lossTimer = null
    clear(stableTimer)
    stableTimer = timers.setTimeout(() => {
      stableTimer = null
      attempt = 0
    }, WAITS.stableMs)
    const joined = sentToken === null
    token = frame.seatToken
    lastSeq = frame.seq
    if (joined) {
      // A new seat owns nothing of the old one: what was waiting for an answer belonged to somebody else.
      confirmed = null
      failPending('lost')
    }
    adoptOwn(frame.view, frame.cleared === true)
    // A rename the page missed while it was away leaves the address it last saw behind.
    const former = state.view?.room.slug
    const arrivedAt = timers.now()
    set({
      status: 'live',
      view: frame.view,
      seq: frame.seq,
      welcomedAt: arrivedAt,
      kickedSeats: [],
      // The server read its clock about halfway through the round trip. One without `serverNow` leaves the device's.
      clockOffset:
        typeof frame.serverNow === 'number'
          ? Math.round(frame.serverNow - (helloAt + arrivedAt) / 2)
          : 0,
      slow: false,
      codeRefused: false,
      build: typeof frame.build === 'string' ? frame.build : null,
    })
    remember(frame.view, former)
    // The token is stored: a tab waiting for the lock finds it.
    releaseLock()
    resume(frame.view)
    saidAway = false
    if (hiddenLong) sayAway()
  }

  /** The card a welcome shows as the seat's own is the room's: another tab may have changed or cleared it since. */
  function adoptOwn(view: View, cleared: boolean) {
    const round = currentRound(view)
    if (round.state !== 'voting') return
    const card = round.votes.find((vote) => vote.seat === view.self)?.card?.label
    if (card !== undefined) return learn(round.id, card)
    // Gone from the room: forgotten if it was taken back, or if this tab only learnt it and so would never send it.
    if (confirmed?.round === round.id && (cleared || !confirmed.sent)) confirmed = null
  }

  /** The room's card for the seat; it stays this tab's to assert only where this tab sent that very card. */
  function learn(round: RoundId, card: string) {
    const sent = confirmed?.round === round && confirmed.card === card && confirmed.sent
    confirmed = { round, card, sent }
  }

  /**
   * A vote or clear no socket carried that asks for what the room already holds is not sent: a card picked and taken
   * back without a line never reaches the room, where it could end the round.
   */
  function settleUnchanged(view: View, command: VoteCommand): boolean {
    const round = view.activity.rounds.find((candidate) => candidate.id === command.payload.round)
    if (round === undefined) return false
    const card = command.type === 'poker.vote' ? command.payload.card : undefined
    if (round.votes.find((vote) => vote.seat === view.self)?.card?.label !== card) return false
    if (card !== undefined) confirmed = { round: round.id, card, sent: true }
    else if (confirmed?.round === round.id) confirmed = null
    return true
  }

  /**
   * After a welcome: what was not acknowledged goes again with its id, unless no socket carried it and it changes
   * nothing; the own vote is asserted if the view lacks it.
   */
  function resume(view: View) {
    /** Rounds with a vote or clear on the wire: what follows one there must follow it. */
    const sending = new Set<RoundId>()
    for (const entry of Array.from(pending.values())) {
      const { command } = entry
      if (!isVoteKind(command)) {
        pending.delete(entry.id)
        entry.resolve({ ok: false, reason: 'lost' })
        continue
      }
      const { round } = command.payload
      if (!entry.carried && !sending.has(round) && settleUnchanged(view, command)) {
        pending.delete(entry.id)
        if (latestVote === entry.id) latestVote = null
        entry.resolve({ ok: true, unsent: true })
        continue
      }
      sending.add(round)
      transmitEntry(entry)
    }
    publishPending()
    const mine = confirmed
    if (mine === null || !mine.sent || latestVote !== null) return
    const round = currentRound(view)
    if (round.id !== mine.round || round.state !== 'voting') return
    if (round.votes.some((vote) => vote.seat === view.self)) return
    void send({ type: 'poker.vote', payload: { round: mine.round, card: mine.card } })
  }

  function applyEvent(frame: Extract<ServerFrame, { frame: 'evt' }>) {
    const view = state.view
    // After a 4004 the old view is still shown: nothing applies to it before the new welcome.
    if (!welcomed || view === null || frame.seq <= lastSeq) return
    if (frame.seq !== lastSeq + 1) return dropped()
    const { frame: _frame, seq: _seq, ...rest } = frame
    let next = evolveView(view, rest as Event)
    // A vote the room dropped (cleared elsewhere, or the seat became a spectator) is no longer the seat's to assert.
    if (
      (rest.type === 'poker.voteCleared' && rest.payload.seat === next.self) ||
      (rest.type === 'seat.roleChanged' &&
        rest.payload.seat === next.self &&
        rest.payload.role === 'spectator')
    )
      confirmed = null
    if (rest.type === 'seat.left' && rest.payload.seat === view.self) leaving = true
    // The seat's own card comes from its command: an ack that beat its event waited here, so the order of votes stays the server's.
    if (rest.type === 'poker.voted' && rest.payload.seat === next.self)
      next = ownCard(next, rest.payload.round)
    lastSeq = frame.seq
    if (next === view) return setFromEvent({ seq: lastSeq })
    setFromEvent({
      view: next,
      seq: lastSeq,
      ...(rest.type === 'seat.kicked'
        ? { kickedSeats: [...state.kickedSeats, rest.payload.seat] }
        : {}),
    })
    const room = next.room
    if (
      room.name !== view.room.name ||
      room.access !== view.room.access ||
      room.code !== view.room.code ||
      room.slug !== view.room.slug
    )
      remember(next, view.room.slug)
  }

  function answer(id: string, result: CommandResult) {
    const entry = pending.get(id)
    if (entry === undefined) return
    pending.delete(id)
    if (entry.command.type === 'seat.leave' && !result.ok) leaving = false
    if (id === latestVote) {
      latestVote = null
      if (result.ok) settleVote(entry.command)
    }
    publishPending()
    entry.resolve(result)
  }

  /** The card the seat's latest unanswered vote names in `round`, if that is what it last asked for. */
  function waitingCard(round: RoundId): string | undefined {
    let card: string | undefined
    for (const { command } of pending.values()) {
      if (command.type === 'poker.vote' && command.payload.round === round)
        card = command.payload.card
      else if (command.type === 'poker.clearVote' && command.payload.round === round)
        card = undefined
    }
    return card
  }

  /**
   * The view with the seat's own card in `round`, where the round is voting and holds the seat's vote: the card of
   * the vote still waiting for its answer, else the acknowledged one.
   */
  function ownCard(view: View, round: RoundId): View {
    const voting = view.activity.rounds.find((candidate) => candidate.id === round)
    if (voting?.state !== 'voting') return view
    if (!voting.votes.some((vote) => vote.seat === view.self)) return view
    const label = waitingCard(round) ?? (confirmed?.round === round ? confirmed.card : undefined)
    const card = label === undefined ? undefined : findCard(voting.deck, label)
    return card === undefined ? view : withOwnVote(view, round, card)
  }

  /** An acknowledged vote shows as the seat's own card, whichever of its event and its ack came first. */
  function settleVote(command: Command) {
    const view = state.view
    if (view === null) return
    if (command.type === 'poker.clearVote') {
      confirmed = null
      return set({})
    }
    if (command.type !== 'poker.vote') return
    confirmed = { round: command.payload.round, card: command.payload.card, sent: true }
    set({ view: ownCard(view, command.payload.round) })
  }

  /**
   * An `own` frame: another tab of this seat voted, or the room answers a repeat of this one's. The card waits here
   * for its event like an ack does.
   */
  function held(round: RoundId, card: string | null) {
    const view = state.view
    if (!welcomed || view === null) return
    if (card !== null) learn(round, card)
    else if (confirmed?.round === round) confirmed = null
    set({ view: ownCard(view, round) })
  }

  function transmitEntry(entry: Entry) {
    entry.carried = true
    transmit({ frame: 'cmd', id: entry.id, ...entry.command, traceparent: entry.traceparent })
  }

  /**
   * Of the votes and clears of one round that no socket carried, only the last counts: the ones before it are done
   * with. Answers when the oldest of them was made, so that a new card does not start its wait over.
   */
  function replaceUnsent(round: RoundId): number | undefined {
    let since: number | undefined
    for (const entry of Array.from(pending.values())) {
      const { command } = entry
      if (entry.carried || !isVoteKind(command) || command.payload.round !== round) continue
      since ??= entry.sentAt
      pending.delete(entry.id)
      entry.resolve({ ok: true, unsent: true })
    }
    return since
  }

  // What the interface calls.

  function send(command: Command): Promise<CommandResult> {
    const queued = isVoteKind(command)
    const live = welcomed && socket !== null
    if (disposed || halted || state.view === null || (!live && !queued))
      return Promise.resolve({ ok: false, reason: 'offline' })
    counter += 1
    const id = `${session}-${counter}`
    return new Promise<CommandResult>((resolve) => {
      const since = isVoteKind(command) ? replaceUnsent(command.payload.round) : undefined
      const entry: Entry = {
        id,
        command,
        sentAt: since ?? timers.now(),
        traceparent: newTraceparent(ports.random),
        resolve,
        carried: false,
      }
      pending.set(id, entry)
      if (queued) latestVote = id
      if (command.type === 'seat.leave') leaving = true
      if (live) transmitEntry(entry)
      publishPending()
    })
  }

  function sendFx(fx: Fx): boolean {
    if (disposed || halted || !welcomed || socket === null) return false
    const now = timers.now()
    if (lastFx !== null && now - lastFx < LIMITS.fxIntervalMs) return false
    lastFx = now
    transmit({ frame: 'fx', type: fx.type, payload: fx.payload })
    return true
  }

  function submitCode(typed: string) {
    if (state.status !== 'locked' || typed.length === 0) return
    code = typed
    codeSource = 'typed'
    begin()
  }

  function acceptNewRoom() {
    if (state.status !== 'changed-hands' || slug === undefined || found === null) return
    knownCreatedAt = found.createdAt
    store.recent.upsert({
      slug,
      name: found.name,
      createdAt: found.createdAt,
      code: null,
      pinned: false,
      visitedAt: timers.now(),
    })
    store.seat.clear(slug)
    token = null
    if (codeSource === 'recent') code = undefined
    set({ changedHands: null })
    begin()
  }

  function rejoin() {
    const { status } = state
    if (status !== 'kicked' && status !== 'gone' && status !== 'no-room') return
    // The room made at this address since is another one: its date is not the dead one's.
    if (status === 'no-room' && slug !== undefined) {
      knownCreatedAt = null
      store.recent.update(slug, { createdAt: null })
    }
    begin()
  }

  /** A person decided: connect now, as for a first visit. */
  function begin() {
    halted = false
    started = true
    attempt = 0
    startSlowTimer()
    set({
      status: 'connecting',
      slow: false,
      codeRefused: false,
      pausedUntil: null,
      view: token === null ? null : state.view,
    })
    openSocket()
  }

  function onOnline() {
    if (halted || !started) return
    attempt = 0
    closeSocket()
    startLossTimer()
    openSocket()
  }

  /**
   * The device lost its network: a loss without the grace. The signal can be wrong (a network adapter that comes and
   * goes), so the client keeps trying as after any other loss.
   */
  function onOffline() {
    if (halted || !started) return
    if (socket !== null) dropped()
    showLoss()
  }

  // Presence: the room is told only by a live socket; a refusal changes nothing here.

  function sayAway() {
    if (!welcomed || socket === null) return
    saidAway = true
    void send({ type: 'seat.setPresence', payload: { presence: 'away' } })
  }

  function onHidden() {
    if (awayTimer !== null || hiddenLong) return
    awayTimer = timers.setTimeout(() => {
      awayTimer = null
      hiddenLong = true
      sayAway()
    }, WAITS.awayAfterMs)
  }

  function returned() {
    clear(awayTimer)
    awayTimer = null
    hiddenLong = false
    if (!saidAway) return
    saidAway = false
    void send({ type: 'seat.setPresence', payload: { presence: 'active' } })
  }

  function onVisible() {
    returned()
    if (halted || !started) return
    // A tab already waiting for the lock keeps its place.
    if (socket === null) return unlock === null ? openSocket() : undefined
    if (welcomed && timers.now() - heard > WAITS.staleMs) {
      closeSocket()
      startLossTimer()
      openSocket()
    }
  }

  const offOnline = ports.signals.onOnline(onOnline)
  const offOffline = ports.signals.onOffline(onOffline)
  const offVisible = ports.signals.onVisible(onVisible)
  const offHidden = ports.signals.onHidden(onHidden)

  function dispose() {
    if (disposed) return
    disposed = true
    offOnline()
    offOffline()
    offVisible()
    offHidden()
    clear(awayTimer)
    closeSocket()
    clear(reconnectTimer)
    clear(lossTimer)
    clear(stableTimer)
    clear(slowTimer)
    for (const handle of effectTimers.values()) clear(handle)
    effectTimers.clear()
    failPending('offline')
    clear(unsentTimer)
    listeners.clear()
    clear(publishTimer)
  }

  // The way in (figure entry.svg): look the address up, then join.

  function proceed() {
    started = true
    openSocket()
  }

  function decide(result: RoomLookup) {
    if (disposed || slug === undefined) return
    if (result.kind === 'free') return stop('no-room')
    found = result
    const remembered = store.recent.get(slug)?.createdAt ?? null
    if (remembered !== null && remembered !== result.createdAt) {
      stop('changed-hands')
      set({ changedHands: { remembered, found: result.createdAt } })
      return
    }
    knownCreatedAt = result.createdAt
    proceed()
  }

  if (slug !== undefined) startSlowTimer()
  if (slug === undefined) stop('no-room')
  else if (ports.lookup === undefined) proceed()
  else {
    let waiting = true
    const answered = (next: () => void) => {
      if (!waiting || disposed) return
      waiting = false
      clear(giveUp)
      next()
    }
    const giveUp = timers.setTimeout(() => answered(proceed), WAITS.lookupMs)
    ports.lookup(slug).then(
      (result) => answered(() => decide(result)),
      () => answered(proceed),
    )
  }

  return {
    state: {
      subscribe: (listener) => {
        listeners.add(listener)
        return () => {
          listeners.delete(listener)
        }
      },
      getSnapshot: () => published,
    },
    send,
    sendFx,
    submitCode,
    acceptNewRoom,
    rejoin,
    dispose,
  }
}
