/**
 * A named state as what the app takes from its surroundings: an `AppEnv` whose room client holds one fixed state, the
 * path to open, and the clock. The views are the arena's scenarios played by the simulator, so a screen is proven on
 * the same rooms as the table. No socket, no request that answers by itself, no chance.
 */
import { memoryStorage } from '@fpp/test-kit/storage'
import {
  createLocalStore,
  NO_SIGNALS,
  type ClientPorts,
  type ClientStatus,
  type CommandResult,
  type LocalStore,
  type RoomClient,
  type RoomClientState,
} from '@fpp/room-client'
import { SERVICE } from '@fpp/telemetry/names'
import { createBrowserTelemetry } from '@fpp/telemetry/reporter'
import { playScript } from '@fpp/room-core/sim'
import {
  DECKS,
  parseAccessCode,
  parseSlug,
  type Topic,
  type TopicState,
  type View,
} from '@fpp/room-core/types'
import { scenarioById } from '@fpp/table/scenarios'
import type { AppEnv } from '../../src/app-env.tsx'
import history from '../insights-history.json' with { type: 'json' }
import { oneSessionHistory } from '../one-session.ts'
import { DOOR_STATES, LINE_STATES, ROUND_STATES, STATUSES, type State } from './cases.ts'

/** The room a status state shows where the status keeps a view. */
const STATUS_SCENARIO = '9-voting'
const ADDRESS = '482913'
/** 2026-01-15T10:00:00Z, for the screens that have no scenario. */
const NOW = 1_768_471_200_000
const DAY_MS = 86_400_000

function lastFrame(id: string): { readonly view: View; readonly now: number } {
  const scenario = scenarioById(id)
  const frame = scenario === undefined ? undefined : playScript(scenario.script).at(-1)
  if (frame === undefined) throw new Error(`no scenario ${id}`)
  return frame
}

/** The same table as a spectator sees it: the own seat watches, so it holds no card. */
function watched(view: View): View {
  return {
    ...view,
    seats: view.seats.map((seat) =>
      seat.index === view.self ? { ...seat, role: 'spectator' } : seat,
    ),
    activity: {
      ...view.activity,
      rounds: view.activity.rounds.map((round) => ({
        ...round,
        votes: round.votes.filter((vote) => vote.seat !== view.self),
      })),
    },
  }
}

/** The round with its cards up: the seats on 5 and 8 in turn. */
function turned(view: View): View {
  const { current, rounds } = view.activity
  return {
    ...view,
    activity: {
      ...view.activity,
      rounds: rounds.map((round) => {
        if (round.id !== current) return round
        const cards = round.deck.cards.filter((card) => card.value === 5 || card.value === 8)
        const votes = round.votes.map((vote, nth) => ({ ...vote, card: cards[nth % 2]! }))
        return { ...round, state: 'revealed', votes }
      }),
    },
  }
}

/** A round state's frame: its scenario, moved on in time or given a timer as the state says. */
function roundFrame(name: string): { readonly view: View; readonly now: number } {
  const state = ROUND_STATES[name]
  if (state === undefined) throw new Error(`no round state ${name}`)
  const frame = lastFrame(state.scenario)
  const { now } = frame
  const seen = state.watching === true ? watched(frame.view) : frame.view
  const view = state.turned === true ? turned(seen) : seen
  const current = view.activity.rounds.find((round) => round.id === view.activity.current)!
  const at = state.after === undefined ? now : current.startedAt + state.after
  if (state.timer === undefined) return { view, now: at }
  const timerEndsAt = at + state.timer * 1000
  const rounds = view.activity.rounds.map((round) =>
    round.id === current.id ? { ...round, timerEndsAt } : round,
  )
  return { view: { ...view, activity: { ...view.activity, rounds } }, now: at }
}

/** What the client holds in a status: whether it kept the view, and what the status adds. */
export function clientState(status: ClientStatus, view: View): RoomClientState {
  const base: RoomClientState = {
    status,
    view,
    seq: 1,
    pending: [],
    ownVote: null,
    closeCode: null,
    welcomedAt: null,
    kickedSeats: [],
    clockOffset: 0,
    build: null,
    slow: false,
    codeRefused: false,
    pausedUntil: null,
    changedHands: null,
    effects: [],
  }
  const none = { view: null, seq: 0 }
  switch (status) {
    case 'connecting':
      return { ...base, ...none }
    case 'locked':
      return { ...base, ...none, codeRefused: true }
    case 'changed-hands':
      return { ...base, ...none, changedHands: { remembered: NOW - 90 * DAY_MS, found: NOW } }
    case 'gone':
    case 'no-room':
      return { ...base, ...none }
    case 'reconnecting':
      return { ...base, closeCode: 1006 }
    case 'reload-required':
      return { ...base, closeCode: 4001 }
    case 'kicked':
      return { ...base, closeCode: 4003 }
    case 'live':
    case 'draining':
      return base
  }
}

/** A room client that never changes: what it was given, and one answer to every command, accepted if none is named. */
const fixedClient = (state: RoomClientState, answer: CommandResult = { ok: true }): RoomClient => ({
  state: { subscribe: () => () => {}, getSnapshot: () => state },
  send: async () => answer,
  sendFx: () => true,
  submitCode: () => {},
  acceptNewRoom: () => {},
  rejoin: () => {},
  dispose: () => {},
})

/** One room of each kind a list holds, and what `GET /api/rooms/:slug` answers for it. */
const CREATED = '2025-11-01T09:00:00.000Z'
const RECENT: readonly {
  readonly slug: string
  readonly name: string | null
  readonly days: number
  readonly pinned?: boolean
  readonly createdAt?: number
  readonly answer: Readonly<Record<string, unknown>>
}[] = [
  {
    slug: 'platform-and-infrastructure',
    name: 'Platform and infrastructure',
    days: 40,
    pinned: true,
    answer: { state: 'held', access: 'open', seats: { players: 0, spectators: 0 } },
  },
  {
    slug: ADDRESS,
    name: 'Team Alpha',
    days: 1,
    answer: { state: 'held', access: 'open', seats: { players: 4, spectators: 1 } },
  },
  { slug: 'checkout-squad', name: null, days: 12, answer: { state: 'held', access: 'locked' } },
  {
    slug: '771204',
    name: 'Mobile guild',
    days: 63,
    createdAt: NOW - 200 * DAY_MS,
    answer: { state: 'held', access: 'open', seats: { players: 2, spectators: 0 } },
  },
  { slug: '305517', name: null, days: 90, answer: { state: 'free' } },
]

/** Seven more, for a list longer than the page shows at first. */
const MORE: typeof RECENT = Array.from({ length: 7 }, (_, index) => ({
  slug: `squad-${index + 1}`,
  name: null,
  days: 14 + index * 9,
  answer: { state: 'held', access: 'open', seats: { players: index % 3, spectators: 0 } },
}))

const recentRooms = (store: LocalStore, rooms: typeof RECENT): void => {
  for (const room of rooms)
    store.recent.upsert({
      slug: parseSlug(room.slug)!,
      name: room.name,
      createdAt: room.createdAt ?? null,
      code: null,
      pinned: room.pinned ?? false,
      visitedAt: NOW - room.days * DAY_MS,
    })
}

const lookup = (url: string) => {
  const found = [...RECENT, ...MORE].find((room) => url.endsWith(`/api/rooms/${room.slug}`))
  if (found === undefined) return new Promise<never>(() => {})
  const body = { createdAt: CREATED, ...found.answer }
  return Promise.resolve({ status: 200, json: async () => body, text: async () => '' })
}

/** What the address of a join screen's room answers (`DOOR_STATES`); `silent` is a server that fails. */
const DOORS: Readonly<Record<string, Readonly<Record<string, unknown>>>> = {
  open: { state: 'held', access: 'open', name: 'Team Alpha', seats: { players: 2, spectators: 1 } },
  crowd: {
    state: 'held',
    access: 'open',
    name: 'Platform and infrastructure',
    seats: { players: 28, spectators: 2 },
  },
  nobody: { state: 'held', access: 'open', name: null, seats: { players: 0, spectators: 0 } },
  locked: { state: 'held', access: 'locked' },
  unknown: { state: 'free' },
  released: { state: 'released', access: 'open', name: null, seats: { players: 0, spectators: 0 } },
}
const door = (name: string) => {
  const body = { createdAt: CREATED, ...DOORS[name] }
  return Promise.resolve({
    status: name === 'silent' ? 503 : 200,
    json: async () => body,
    text: async () => '',
  })
}
const isDoor = (state: State): boolean =>
  state.feature === 'lobby' && (DOOR_STATES as readonly string[]).includes(state.name)

/** The password of the locked states: one a person typed, with a space and a letter of their language. */
const PASSWORD = 'Grüne Wiese 7'

/** The room of an access state: locked where the state says so, and with the own seat alone at the empty table. */
function accessView(name: string, view: View): View {
  if (name === 'empty-table')
    return {
      ...view,
      seats: view.seats.filter((seat) => seat.index === view.self),
      activity: {
        ...view.activity,
        rounds: view.activity.rounds.map((round) => ({ ...round, votes: [] })),
      },
    }
  if (name === 'invite-panel') return view
  return {
    ...view,
    room: { ...view.room, access: 'locked', code: parseAccessCode(PASSWORD)! },
  }
}

/** The room of an address state: live, booked under a name, or at an address another room has since been given. */
function addressClient(name: string, view: View): RoomClient {
  if (name === 'changed-hands') return fixedClient(clientState('changed-hands', view))
  // The scenario's own address is a name; a room starts under a number.
  const slug = parseSlug(name === 'booked' ? 'team-alpha' : ADDRESS)!
  return fixedClient(clientState('live', { ...view, room: { ...view.room, slug } }))
}

/** The room's summary, as `GET /api/rooms/:slug/summary` answers it: two decided topics and one without a final value. */
const summaryTopic = (id: string, over: Record<string, unknown>) => ({
  id,
  position: 0,
  title: id,
  url: null,
  state: 'done',
  final: { label: '5', value: 5, decidedBy: 'settled' },
  open: false,
  leading: { label: '5', value: 5, count: 3 },
  spread: { lowest: 3, highest: 8 },
  rounds: 2,
  durationSeconds: 285,
  ...over,
})
const summaryBody = (name: string) => ({
  room: { slug: ADDRESS, name: 'Team Alpha' },
  topics:
    name === 'none'
      ? []
      : [
          summaryTopic('Checkout redesign', { url: 'https://example.com/browse/SHOP-123' }),
          summaryTopic('Guest checkout', {
            final: { label: '3', value: 3, decidedBy: 'agreed' },
            spread: null,
            rounds: 1,
            durationSeconds: 40,
          }),
          summaryTopic('Voucher codes in the cart, with the rounding the finance team asked for', {
            state: 'active',
            final: null,
            open: true,
            leading: { label: '13', value: 13, count: 2 },
            spread: { lowest: 5, highest: 20 },
            rounds: 3,
            durationSeconds: 1260,
          }),
        ],
  totals: { topics: 3, decided: 2, rounds: 6, durationSeconds: 1585, points: 8 },
})

/** `GET /api/rooms/:slug` for the names the address states type: one free, one another room holds. */
const addressLookup: AppEnv['fetch'] = async (url) => ({
  status: 200,
  text: async () => '',
  json: async () =>
    url.endsWith('/team-beta')
      ? { state: 'held', createdAt: '2026-01-01T00:00:00Z' }
      : { state: 'free' },
})

/** `GET /api/rooms/:slug/topics` for the Insights states: the seeded history, none, a refusal, or no answer yet. */
function insightsRoute(name: string): ReturnType<AppEnv['fetch']> {
  if (name === 'loading') return new Promise(() => {})
  if (name === 'error')
    return Promise.resolve({ status: 500, json: async () => ({}), text: async () => '' })
  const body =
    name === 'one-session'
      ? oneSessionHistory
      : name.startsWith('seeded')
        ? history
        : { room: history.room, topics: [] }
  return Promise.resolve({ status: 200, json: async () => body, text: async () => '' })
}

/** A topic of the queue states; its id is its title, which the round of the done one names. */
const topic = (
  title: string | null,
  state: TopicState,
  more: Partial<Pick<Topic, 'url' | 'ref' | 'final'>> = {},
): Topic =>
  ({ id: title ?? 'untitled', title, url: null, ref: null, state, final: null, ...more }) as Topic

const reference = (key: string) => ({ source: 'jira', id: null, key, site: null }) as Topic['ref']

/** The room of a topics state: its queue, with the done topic's revealed round where one is. */
function topicsView(name: string, view: View): View {
  if (name === 'empty' || name === 'csv') return { ...view, topics: [topic(null, 'active')] }
  const current = view.activity.rounds.find((round) => round.id === view.activity.current)!
  if (name === 'many')
    return {
      ...view,
      topics: Array.from({ length: 200 }, (_, index) =>
        topic(`Topic ${index + 1}`, index === 0 ? 'active' : 'queued', {
          ref: reference(`SHOP-${index + 101}`),
        }),
      ),
    }
  const done = 'Checkout redesign'
  const settled = { label: '5', value: 5, decidedBy: 'settled', round: 'done' } as Topic['final']
  return {
    ...view,
    topics: [
      topic(done, 'done', {
        url: 'https://example.com/browse/SHOP-123',
        ref: reference('SHOP-123'),
        final: settled,
      }),
      topic('Guest checkout', 'skipped'),
      topic('Voucher codes in the cart, with the rounding the finance team asked for', 'active', {
        ref: reference('SHOP-124'),
      }),
      topic('Search filters', 'queued', {
        url: 'https://example.com/example/shop/issues/42',
        ref: { source: 'github', id: null, key: 'example/shop#42', site: null } as Topic['ref'],
      }),
      topic('Offline mode', 'queued'),
    ],
    activity: {
      ...view.activity,
      rounds: [
        {
          ...current,
          id: 'done' as typeof current.id,
          topic: done as typeof current.topic,
          state: 'revealed',
          revealedAt: current.startedAt,
          votes: [],
        },
        ...view.activity.rounds,
      ],
    },
  }
}

const isLine = (state: State): boolean =>
  state.feature === 'room' && (LINE_STATES as readonly string[]).includes(state.name)

/** The own seat before its vote reached the room: the view holds none of it. */
const unvoted = (view: View): View => ({
  ...view,
  activity: {
    ...view.activity,
    rounds: view.activity.rounds.map((round) => ({
      ...round,
      votes: round.votes.filter((vote) => vote.seat !== view.self),
    })),
  },
})

/** The room of a line that fails: every command of it is answered as the client answers there. */
function lineClient(name: string, view: View): RoomClient {
  if (name === 'slow') return fixedClient({ ...clientState('connecting', view), slow: true })
  const seen = unvoted(view)
  if (name === 'late-vote') {
    // The vote meets a round whose cards are up: the answer brings the revealed table with it.
    let state = clientState('live', seen)
    const listeners = new Set<() => void>()
    return {
      ...fixedClient(state),
      state: {
        subscribe: (listener) => {
          listeners.add(listener)
          return () => void listeners.delete(listener)
        },
        getSnapshot: () => state,
      },
      send: async () => {
        state = clientState('live', turned(seen))
        for (const listener of listeners) listener()
        return { ok: false, reason: 'round_closed' }
      },
    }
  }
  const ownVote = { round: view.activity.current, card: '5', pending: true, unsent: true }
  return fixedClient(
    { ...clientState('reconnecting', seen), ownVote },
    { ok: false, reason: 'offline' },
  )
}

function clientOf(state: State, view: View, now: number): RoomClient {
  if (isLine(state)) return lineClient(state.name, view)
  if (state.feature === 'topics')
    return fixedClient(clientState('live', topicsView(state.name, view)))
  // The Topics panel of the rail lists the five topics of every state.
  if (state.feature === 'rail' && state.name === 'topics')
    return fixedClient(clientState('live', topicsView('five', view)))
  if (state.feature === 'address') return addressClient(state.name, view)
  // The room stands at its number, the address the seat's secret is kept under.
  if (state.feature === 'summary')
    return fixedClient(
      clientState('live', { ...view, room: { ...view.room, slug: parseSlug(ADDRESS)! } }),
    )
  if (state.feature !== 'access' && state.feature !== 'home')
    return fixedClient(
      clientState(STATUSES.find((status) => state.name === `status-${status}`) ?? 'live', view),
    )
  // The switcher marks the room the person is in, which the list knows by this address.
  if (state.feature === 'home')
    return fixedClient(
      clientState('live', { ...view, room: { ...view.room, slug: parseSlug(ADDRESS)! } }),
    )
  if (state.name === 'locked-wrong') return fixedClient(clientState('locked', view))
  if (state.name === 'locked-paused')
    return fixedClient({
      ...clientState('locked', view),
      codeRefused: false,
      pausedUntil: now + 60_000,
    })
  return fixedClient(clientState('live', accessView(state.name, view)))
}

/** The deck-later state: the room's deck is another than the one the open round plays, as after a change with cards in. */
function withDeckChange(state: State, view: View): View {
  if (state.feature !== 'settings' || state.name !== 'deck-later') return view
  const { room } = view
  return { ...view, room: { ...room, settings: { ...room.settings, deck: DECKS['t-shirt'] } } }
}

export type Fixture = {
  readonly path: string
  readonly env: AppEnv
}

/** The address a state opens: a room's own, except for the pages beside it. */
function pathOf(state: State): string {
  if (state.feature === 'home') return state.name === 'switcher' ? `/room/${ADDRESS}` : '/room'
  if (state.feature !== 'lobby' || isDoor(state)) return `/room/${ADDRESS}`
  return state.name === 'not-found' ? '/room/no/such/page' : '/room/new'
}

export function fixtureOf(state: State, activate: AppEnv['activate']): Fixture {
  const status = STATUSES.find((candidate) => state.name === `status-${candidate}`)
  const scenario =
    // The phone frame's menu and sheets, over the nine-seat table: `result` after its reveal, every other before it.
    state.feature === 'phone'
      ? state.name === 'result'
        ? '9-split-reveal'
        : '9-voting'
      : state.feature === 'lobby' || (state.feature === 'home' && state.name !== 'switcher')
        ? null
        : state.feature === 'access' ||
            state.feature === 'home' ||
            state.feature === 'settings' ||
            state.feature === 'address' ||
            state.feature === 'topics' ||
            state.feature === 'summary' ||
            state.feature === 'insights' ||
            state.feature === 'rail' ||
            status ||
            isLine(state) ||
            state.name === 'name' ||
            state.name === 'bar-tip' ||
            state.name.startsWith('feedback-')
          ? STATUS_SCENARIO
          : // The removal question needs seats to remove: the nine-seat voting table.
            state.name === 'kick'
            ? '9-voting'
            : state.name
  const frame =
    state.feature === 'round'
      ? roundFrame(state.name)
      : scenario === null
        ? null
        : lastFrame(scenario)
  const now = frame?.now ?? NOW
  const storage = memoryStorage()
  const ports: ClientPorts = {
    WebSocket: (() => {
      throw new Error('the harness opens no socket')
    }) as unknown as ClientPorts['WebSocket'],
    storage,
    // No timer runs, so nothing moves under a screenshot; the address field's lookup waits on one, so there they do.
    // A rail's tip and an address's answer come after a delay: those states run on the page's timers.
    timers:
      state.feature === 'address' || state.feature === 'rail'
        ? {
            now: () => now,
            setTimeout: (run, ms) => window.setTimeout(run, ms),
            clearTimeout: (handle) => window.clearTimeout(handle as number),
          }
        : { now: () => now, setTimeout: () => 0, clearTimeout: () => {} },
    signals: NO_SIGNALS,
    random: () => 0.5,
  }
  const store = createLocalStore({ storage, now: () => now, random: ports.random })
  // The join screen is for a device without a name; a new room is most often one's first.
  if (state.name !== 'name' && !isDoor(state) && !state.name.startsWith('new-'))
    store.profile.set({ name: 'Mara', avatar: 'seed' })
  // The rail's panel the device remembers: the rail states name it, the removal question needs the people list.
  const panel = state.feature === 'rail' ? state.name : state.name === 'kick' ? 'people' : null
  if (panel !== null && panel !== 'closed') store.prefs.set({ ...store.prefs.get(), panel })
  // Every room is read by a seat that holds its secret, under the address the page opens it at and the room's own: the
  // summary panel beside the table reads with it, and a read that is refused would draw an alert in a screenshot.
  if (frame !== null)
    for (const slug of new Set([ADDRESS, frame.view.room.slug]))
      store.seat.set(parseSlug(slug)!, 'seat-secret')
  if (state.feature === 'home' && !['empty', 'naming'].includes(state.name))
    recentRooms(store, state.name === 'many' ? [...RECENT, ...MORE] : RECENT)
  const client = frame === null ? null : clientOf(state, withDeckChange(state, frame.view), now)
  const env: AppEnv = {
    ports,
    store,
    keepsStorage: true,
    createClient: () => {
      if (client === null) throw new Error(`the state ${state.name} opens no room`)
      return client
    },
    origin: 'https://example.com',
    // `new-failed` is answered with an error; every other request stays open.
    // `feedback-refused` is answered with a 429: the window of the feedback route, the refusal the panel shows.
    // The panel's summary read is answered only in the summary states and the rail's Topics panel, which holds the
    // summary; elsewhere it stays open, so the panel is the same in every screenshot and no state waits on it.
    fetch: (url) =>
      new URL(url).pathname.endsWith('/summary')
        ? state.feature === 'summary' || (state.feature === 'rail' && state.name === 'topics')
          ? Promise.resolve({
              status: 200,
              json: async () => summaryBody(state.feature === 'summary' ? state.name : 'decided'),
              text: async () => '',
            })
          : new Promise(() => {})
        : // The Insights panel's read: the Insights states answer by name, the rail's Insights panel with the seeded
          // history; elsewhere it stays open, so the panel shows its loading card and no screenshot depends on when an
          // answer lands.
          new URL(url).pathname.endsWith('/topics')
          ? insightsRoute(
              state.feature === 'insights'
                ? state.name
                : state.feature === 'rail' && state.name === 'insights'
                  ? 'seeded'
                  : 'loading',
            )
          : state.feature === 'address'
            ? addressLookup(url)
            : state.feature === 'home'
              ? lookup(url)
              : isDoor(state)
                ? door(state.name)
                : state.name === 'new-failed'
                  ? Promise.resolve({ status: 500, json: async () => ({}), text: async () => '' })
                  : state.name === 'feedback-refused'
                    ? Promise.resolve({ status: 429, json: async () => ({}), text: async () => '' })
                    : new Promise(() => {}),
    hash: () => '',
    watchHash: () => () => {},
    copy: () => Promise.resolve(true),
    download: () => {},
    share: () => Promise.resolve(),
    activate,
    prefersDark: () => matchMedia('(prefers-color-scheme: dark)').matches,
    prefersReducedMotion: () => matchMedia('(prefers-reduced-motion: reduce)').matches,
    shortLandscape: () => innerHeight <= 430 && innerWidth > innerHeight,
    coarsePointer: () => matchMedia('(pointer: coarse)').matches,
    windowWidth: () => innerWidth,
    watchSystem: (listener) => {
      addEventListener('resize', listener)
      return () => removeEventListener('resize', listener)
    },
    tabs: { hold: () => () => {}, elsewhere: async () => false },
    newAvatar: () => 'seed',
    reload: () => {},
    // No endpoint: the harness records and sends nothing.
    telemetry: createBrowserTelemetry({
      endpoint: undefined,
      service: SERVICE.room,
      build: undefined,
      route: () => 'other',
      fetch: () => Promise.resolve(),
      now: () => now,
      schedule: () => {},
    }),
  }
  return { path: pathOf(state), env }
}
