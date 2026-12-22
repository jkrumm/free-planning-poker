/**
 * History on Postgres (docs/v9/ARCHITECTURE.md, Data model: topics are written through). Each room's writes run in
 * the order the runtime handed them over, one transaction each, retried for as long as Postgres is away; a write that
 * fails for another reason is a bug, rejected to the runtime, which records it once.
 */
import type { History, RoomKey } from '@fpp/room-core/server'
import type { Topic } from '@fpp/room-core/types'
import * as Effect from 'effect/Effect'
import { serialQueue } from '../core/serial-queue.ts'
import { toDate } from '../core/time.ts'
import { type DbError, guarded, retryWhileDown } from './resilience.ts'
import { type DbServices, type Run, transact } from './run.ts'
import { type RoomUpdate, updateRoom } from './rooms.ts'
import { insertRound } from './rounds.ts'
import { type QueueTopic, recordDecision, writeQueue } from './topics.ts'
import { hashVisitor } from '../core/visitor.ts'
import { recordEstimatingDay } from './visitors.ts'

export type PostgresHistory = History & {
  readonly idle: () => Promise<void>
  readonly abort: () => void
}

/** The queue key of estimating days, which belong to no room. */
const VISITORS = 'visitors'

/** Rooms whose last written row and queue are remembered, to write only what changed; past it, a room writes whole. */
const REMEMBERED_ROOMS = 10_000

type Written = { row: string; topics: Map<string, { text: string; position: number }> }

const queueTopic = (topic: Topic, position: number): QueueTopic => ({
  id: topic.id,
  position,
  title: topic.title ?? '',
  url: topic.url,
  source: topic.ref?.source ?? null,
  externalId: topic.ref?.id ?? null,
  externalKey: topic.ref?.key ?? null,
  externalSite: topic.ref?.site ?? null,
  state: topic.state,
})

export function postgresHistory(deps: {
  readonly run: Run
  /** The server secret of the device hash (`VISITOR_KEY`). */
  readonly visitorKey: string
  readonly now: () => Date
}): PostgresHistory {
  const { run, now } = deps
  const queue = serialQueue()
  const written = new Map<RoomKey, Written>()
  const stop = new AbortController()

  const write = (key: string, effect: Effect.Effect<unknown, DbError, DbServices>): Promise<void> =>
    queue.run(key, () => run(retryWhileDown(effect).pipe(Effect.asVoid), stop.signal))

  return {
    room: (key, entry) => {
      const before = written.get(key)
      const update: RoomUpdate = {
        name: entry.room.name,
        settings: entry.room.settings,
        access: entry.room.access,
        accessCode: entry.room.code,
        accessEpoch: entry.accessEpoch,
      }
      const row = JSON.stringify(update)
      const topics: Written['topics'] = new Map()
      const changed: QueueTopic[] = []
      // A topic that only shifted, as every one does when the room lets an older one go: one statement moves them all.
      const moved: { id: string; position: number }[] = []
      entry.topics.forEach((topic, position) => {
        const stored = queueTopic(topic, position)
        const text = JSON.stringify({ ...stored, position: 0 })
        topics.set(topic.id, { text, position })
        const held = before?.topics.get(topic.id)
        if (held?.text !== text) changed.push(stored)
        else if (held.position !== position) moved.push({ id: topic.id, position })
      })
      const removed = [...(before?.topics.keys() ?? [])].filter((id) => !topics.has(id))
      const rowChanged = before?.row !== row
      if (!rowChanged && changed.length === 0 && moved.length === 0 && removed.length === 0) return
      if (written.size >= REMEMBERED_ROOMS && before === undefined) written.clear()
      written.set(key, { row, topics })
      const roomId = Number(key)
      return write(
        key,
        guarded(
          transact(
            Effect.gen(function* () {
              if (rowChanged) yield* updateRoom({ roomId, row: update, now: now() })
              yield* writeQueue({
                roomId,
                topics: changed,
                removed,
                moved,
                whole: before === undefined,
              })
            }),
          ),
        ),
      ).catch((error: unknown) => {
        // What this room's row holds is no longer known: its next change writes it whole.
        written.delete(key)
        throw error
      })
    },
    round: (key, { result, round }) =>
      write(
        key,
        guarded(
          insertRound({
            round: {
              id: round.id,
              roomId: Number(key),
              topicId: round.topic,
              no: round.no,
              attempt: round.attempt,
              deck: { id: result.round.deck },
              startedAt: toDate(round.startedAt),
              revealedAt: toDate(round.revealedAt),
              players: round.players,
              spectators: round.spectators,
              distribution: result.round.distribution,
              consensus: result.round.consensus,
              autoReveal: round.autoReveal,
            },
            votes: round.votes.map((vote) => ({
              seat: vote.seat,
              label: vote.label,
              value: vote.value,
            })),
          }),
        ),
      ),
    decision: (key, result) =>
      write(
        key,
        guarded(
          recordDecision({
            roomId: Number(key),
            topicId: result.topic.id,
            finalLabel: result.final.label,
            finalValue: result.final.value,
            decidedBy: result.final.decidedBy,
            decidedAt: toDate(result.at),
          }),
        ),
      ),
    estimatingDay: ({ day, device }) => {
      const visitor = hashVisitor({ key: deps.visitorKey, deviceId: device })
      return write(VISITORS, guarded(recordEstimatingDay({ day, visitor })))
    },
    idle: queue.idle,
    abort: () => stop.abort(),
  }
}
