/**
 * The protocol's names and numbers as runtime values, with no Zod: version, frame, command, event, fx and rejection
 * names, close codes, limits. Each list is checked against its type below, so a name added to one and not the other
 * fails `tsc`.
 */
import type {
  CommandType,
  EventType,
  FrameName,
  FxType,
  NackReason,
  ServerCommandType,
} from './types.ts'

export const PROTOCOL_VERSION = 1

/** The owners a command or event type may start with (invariant 16). */
export const OWNERS = ['poker', 'topic', 'seat', 'room'] as const

export const FRAME_NAMES = [
  'hello',
  'welcome',
  'cmd',
  'ack',
  'nack',
  'evt',
  'own',
  'fx',
  'ping',
  'pong',
] as const satisfies readonly FrameName[]

export const COMMAND_TYPES = [
  'poker.vote',
  'poker.clearVote',
  'poker.reveal',
  'poker.cancelReveal',
  'poker.revote',
  'poker.reset',
  'poker.settle',
  'topic.add',
  'topic.update',
  'topic.move',
  'topic.remove',
  'topic.next',
  'seat.rename',
  'seat.setRole',
  'seat.setPresence',
  'seat.kick',
  'seat.leave',
  'room.setSettings',
  'room.setTitle',
] as const satisfies readonly CommandType[]

export const SERVER_COMMAND_TYPES = [
  'seat.join',
  'seat.setConnection',
  'room.setAccess',
  'room.setSlug',
  'poker.countdownElapsed',
  'poker.timerElapsed',
] as const satisfies readonly ServerCommandType[]

export const EVENT_TYPES = [
  'poker.roundStarted',
  'poker.voted',
  'poker.voteCleared',
  'poker.countdownStarted',
  'poker.countdownCancelled',
  'poker.revealed',
  'topic.added',
  'topic.updated',
  'topic.moved',
  'topic.removed',
  'topic.activated',
  'topic.closed',
  'topic.decided',
  'seat.joined',
  'seat.renamed',
  'seat.roleChanged',
  'seat.presenceChanged',
  'seat.left',
  'seat.kicked',
  'room.settingsChanged',
  'room.titleChanged',
  'room.accessChanged',
  'room.slugChanged',
] as const satisfies readonly EventType[]

export const FX_TYPES = ['seat.react', 'seat.poke'] as const satisfies readonly FxType[]

export const NACK_REASONS = [
  'invalid',
  'not_seated',
  'forbidden',
  'seat_unknown',
  'players_full',
  'spectators_full',
  'round_unknown',
  'round_closed',
  'not_revealed',
  'no_votes',
  'card_unknown',
  'topic_unknown',
  'topic_not_queued',
  'topic_decided',
  'queue_full',
  'rate_limited',
  'internal',
] as const satisfies readonly NackReason[]

/** Close codes of the room socket, in the application range (docs/v9/protocol.md, Close codes). */
export const CLOSE_CODES = {
  version_unsupported: 4001,
  draining: 4002,
  kicked: 4003,
  expired: 4004,
  access_required: 4005,
  rate_limited: 4008,
} as const

/**
 * The reason on a 4005 while a pause after wrong passwords runs, with the whole seconds that are left. It is relative,
 * so a device whose clock is off waits just as long. Without it, the password was missing or wrong.
 */
const PAUSE_REASON = /^paused:(\d{1,5})$/

export const pauseReason = (seconds: number): string => `paused:${seconds}`

/** The seconds a close reason says are left of the pause, or `null` when it names none. */
export function parsePauseReason(reason: string): number | null {
  const seconds = PAUSE_REASON.exec(reason)?.[1]
  return seconds === undefined ? null : Number(seconds)
}

/** The reactions of the picker, and the only ones a seat may throw. */
export const REACTIONS = ['👍', '🎉', '🤔', '☕', '🔥'] as const

/** The round timers a room offers, in seconds; 0 is off. */
export const TIMER_SECONDS = [0, 30, 60, 120] as const

export const LIMITS = {
  players: 30,
  spectators: 20,
  /** Queued and active topics in one room. */
  openTopics: 200,
  /** Done and skipped topics a live room keeps; older ones leave it and stay in history. */
  closedTopics: 500,
  /** A topic's title and link, in UTF-16 units. */
  titleLength: 300,
  urlLength: 2048,
  /** Applied command ids a room remembers to answer a repeat without applying it again. */
  appliedLog: 256,
  revealCountdownMax: 10,
  /** One `fx` per seat in this many milliseconds, whatever its type. */
  fxIntervalMs: 2_000,
} as const

// Every member of each union is listed: these fail to compile when a type gains a name its list lacks.
type Missing<All, Listed> = Exclude<All, Listed>
// oxlint-disable-next-line typescript/no-unnecessary-type-parameters -- T carries the missing names into the type error: the compile-time completeness check
const complete = <T extends never>(): T | undefined => undefined
complete<Missing<FrameName, (typeof FRAME_NAMES)[number]>>()
complete<Missing<CommandType, (typeof COMMAND_TYPES)[number]>>()
complete<Missing<ServerCommandType, (typeof SERVER_COMMAND_TYPES)[number]>>()
complete<Missing<EventType, (typeof EVENT_TYPES)[number]>>()
complete<Missing<FxType, (typeof FX_TYPES)[number]>>()
complete<Missing<NackReason, (typeof NACK_REASONS)[number]>>()
