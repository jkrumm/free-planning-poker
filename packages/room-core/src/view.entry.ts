/**
 * `@fpp/room-core/view`: what a client runs on a seat's view. It holds no rule of the room: those stay on the server.
 */
export {
  activeTopicOf,
  currentRound,
  evolveView,
  latestRound,
  roundBefore,
  openTopics,
  ownSeat,
  roundStatus,
  seatStatus,
  withOwnVote,
} from './view.ts'
export type { RoundStatus, SeatState, SeatStatus, Voter } from './view.ts'
export { cardForKeys, KEY_CHAIN_MS, keyOf } from './keys.ts'
export { buildDecidedResult, buildRevealedResult, distribution, isConsensus } from './result.ts'
export { cuesBetween, mergeNotice, NOTICE_QUIET_MS, noticesBetween } from './notices.ts'
export type { Cue, Notice, NoticeContext, NoticeEffect, PokeNotice, SeatNotice } from './notices.ts'
export { summarize } from './summarize.ts'
export type { Outcome, RoundFigures, RoundSummary } from './summarize.ts'
export { parseTopicLine } from './paste.ts'
export { topicsFromCsv, type CsvTopics } from './csv.ts'
