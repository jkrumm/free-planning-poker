/**
 * `@fpp/room-core/view`: what a client runs on a seat's view. It holds no rule of the room: those stay on the server.
 */
export {
  activeTopicOf,
  currentRound,
  evolveView,
  latestRound,
  MISSING_AFTER_MS,
  ownSeat,
  roundStatus,
  seatStatus,
  withOwnVote,
} from './view.ts'
export type { RoundStatus, SeatState, SeatStatus, Voter } from './view.ts'
export { cardForKeys, KEY_CHAIN_MS, keyOf } from './keys.ts'
export { buildDecidedResult, buildRevealedResult, distribution, isConsensus } from './result.ts'
export type { ResultInput } from './result.ts'
export {
  cuesBetween,
  mergeNotice,
  NOTICE_BURST_MS,
  NOTICE_QUIET_MS,
  noticesBetween,
} from './notices.ts'
export type { Cue, Notice, NoticeContext, NoticeEffect, PokeNotice, SeatNotice } from './notices.ts'
export { summarize } from './summarize.ts'
export type { RoundFigures, RoundSummary } from './summarize.ts'
export { parseTopicLine, parseTopicLines, refFromUrl } from './paste.ts'
export { topicsFromCsv, type CsvTopics } from './csv.ts'
