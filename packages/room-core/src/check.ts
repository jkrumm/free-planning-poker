/**
 * The invariants of a whole room, asserted after every step in the tests and the simulator. `decide` refuses what
 * would break one; this catches what slipped past it. Returns every violation found, empty when the room is sound.
 */
import { findCard } from './decks.ts'
import { activeTopic, openTopics, seatedIn } from './kernel/kernel.evolve.ts'
import { roundOf } from './poker/poker.evolve.ts'
import { LIMITS, TIMER_SECONDS } from './protocol/names.ts'
import type { RoomState } from './state.ts'

const TIMERS = new Set<number>(TIMER_SECONDS)

/** Whether two items share a key. A plain loop: it runs on every list of the room after every step. */
function repeats<T>(items: readonly T[], key: (item: T) => unknown): boolean {
  if (items.length < 2) return false
  const seen = new Set<unknown>()
  for (const item of items) {
    const own = key(item)
    if (seen.has(own)) return true
    seen.add(own)
  }
  return false
}

export function check(state: RoomState): string[] {
  const problems: string[] = []
  const fail = (problem: string) => problems.push(problem)

  // Seats and limits.
  if (repeats(state.seats, (seat) => seat.index)) fail('two seats share an index')
  if (state.seats.some((seat) => seat.index >= state.nextSeat))
    fail('a seat index is not below nextSeat')
  if (seatedIn(state, 'player') > LIMITS.players) fail('more than 30 players')
  if (seatedIn(state, 'spectator') > LIMITS.spectators) fail('more than 20 spectators')

  // Room.
  const { settings } = state.room
  if (
    !Number.isInteger(settings.revealCountdown) ||
    settings.revealCountdown < 0 ||
    settings.revealCountdown > LIMITS.revealCountdownMax
  )
    fail('reveal countdown out of range')
  if (!TIMERS.has(settings.timer)) fail(`timer not one of ${TIMER_SECONDS.join(', ')}`)
  if ((state.room.access === 'locked') !== (state.room.code !== null))
    fail('a locked room has a code and an open one none')
  if (state.applied.length > LIMITS.appliedLog) fail('the applied log is over its bound')

  // Topics.
  const topics = new Set<string>()
  let active = 0
  for (const topic of state.topics) {
    topics.add(topic.id)
    if (topic.state === 'active') active += 1
  }
  if (topics.size !== state.topics.length) fail('two topics share an id')
  if (active !== 1) fail(`${active} active topics, not one`)
  if (openTopics(state) > LIMITS.openTopics) fail('more than 200 open topics')
  // Every topic is either open or closed.
  if (topics.size - openTopics(state) > LIMITS.closedTopics) fail('more than 500 closed topics')

  // Rounds.
  const { rounds, current } = state.activity
  const now = roundOf(state.activity, current)
  if (now === undefined) fail('the current round is missing')
  else if (now.topic !== activeTopic(state)?.id)
    fail('the current round is not on the active topic')
  if (repeats(rounds, (round) => round.id)) fail('two rounds share an id')
  /** Per topic with a round: how many of its rounds are revealed. */
  const revealedOn = new Map<string, number>()
  for (const round of rounds) {
    revealedOn.set(
      round.topic,
      (revealedOn.get(round.topic) ?? 0) + (round.state === 'revealed' ? 1 : 0),
    )
    const at = `round ${round.id}`
    if (!topics.has(round.topic)) fail(`${at} belongs to no topic`)
    if (round.no > state.activity.no) fail(`${at} has a number above the room's count`)
    if (repeats(round.votes, (vote) => vote.seat)) fail(`${at} holds two votes of one seat`)
    for (const vote of round.votes) {
      const card = findCard(round.deck, vote.card.label)
      if (card?.value !== vote.card.value) fail(`${at} holds a card its deck lacks`)
    }
    if (round.state === 'voting') {
      if (round.id !== current) fail(`${at} is voting but not current`)
      if (round.revealedAt !== null) fail(`${at} is voting with a reveal time`)
      for (const vote of round.votes) {
        const seat = state.seats.find((candidate) => candidate.index === vote.seat)
        if (seat?.role !== 'player') fail(`${at} holds a vote of a seat that is no player`)
      }
    } else {
      if (round.revealedAt === null) fail(`${at} is revealed without a reveal time`)
      if (round.countdown !== null) fail(`${at} is revealed with a countdown`)
      if (round.votes.length === 0) fail(`${at} is revealed without a vote`)
    }
  }

  // Topics against rounds.
  for (const topic of state.topics) {
    const revealed = revealedOn.get(topic.id) ?? 0
    if (revealed > 1) fail(`topic ${topic.id} keeps two revealed rounds`)
    if (topic.state === 'queued' && revealedOn.has(topic.id))
      fail(`queued topic ${topic.id} has a round`)
    if (topic.state === 'skipped' && revealed > 0) fail(`skipped topic ${topic.id} had a reveal`)
    // A decision on a round the room does not hold dates from before a cold start, which keeps the value alone.
    const { final } = topic
    if (revealed > 0 || (final !== null && !rounds.some((round) => round.id === final.round)))
      continue
    if (topic.state === 'done') fail(`done topic ${topic.id} has no revealed round`)
    if (final !== null) fail(`topic ${topic.id} is decided without a revealed round`)
  }

  return problems
}
