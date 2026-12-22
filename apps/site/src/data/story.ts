// Every figure /how-it-is-built prints, with the file it was measured or written in. story.test.ts finds each `says` in its
// file, word for word, and counts the sums, so a figure cannot outlive its evidence. The page takes numbers from here only.
const LOAD = 'docs/v9/evidence/load.md'
const TRANSPORT = 'docs/v9/evidence/transport.md'
const LIMITS = 'packages/room-core/src/runtime/limits.ts'

export type Evidence = {
  /** The repository's file that holds it. */
  readonly file: string
  /** What the file says, each word for word. */
  readonly says: readonly string[]
}

export type Figure = Evidence & { readonly value: number }

/** The load tests in which the server was replaced in the middle of a round: the row of each, and its votes. */
const SWAPS = [
  { says: '| handoff, 2026-11-22 | 1 | 2 | 4 | 5,837 | 0 of 15,000 |', votes: 15_000 },
  { says: '| handoff, this row | 8 ms | 0 of 15,000 |', votes: 15_000 },
  { says: '| handoff, master | 55 ms | 0 of 15,000 |', votes: 15_000 },
  { says: '| handoff A | 3 | 30 | **137** | 467 | 0 of 15,000 |', votes: 15_000 },
  { says: '| handoff B | 2 | 7 | 19 | 1,724 | 0 of 15,000 |', votes: 15_000 },
  { says: '| handoff C | 1 | 7 | 32 | 853 | 0 of 15,000 |', votes: 15_000 },
  { says: '| handoff, 30 seats | 3 | 21 | 78 | 1,815 | 0 of 15,030 |', votes: 15_030 },
] as const

const swapRows = SWAPS.map((run) => run.says)

export const story = {
  /** Votes the server had acknowledged in those runs; each was in the reveal that followed. */
  votes: {
    value: SWAPS.reduce((sum, run) => sum + run.votes, 0),
    file: LOAD,
    says: swapRows,
  },
  swaps: { value: SWAPS.length, file: LOAD, says: swapRows },
  missing: { value: 0, file: LOAD, says: swapRows },
  /** Seconds without a connection after a swap: the lowest and the highest median of the seven runs. */
  waitFrom: {
    value: 3.5,
    file: LOAD,
    says: ['| 30 seats | 585, 7,629, 9,043 | 7,635 ms | 5,574 | 6,770 | 3,477,'],
  },
  waitTo: { value: 5.6, file: LOAD, says: ['| 1,076 | 5,622, 6,919 ms (5,117 seats) |'] },
  /** The slowest hundredth of deliveries to a full room, no swap, in ms. */
  fullRoom: { value: 93, file: LOAD, says: ['| steady, 30 seats | 3 | 31 | 93 |'] },
  fullRoomSeats: { value: 30, file: LOAD, says: ['30 is the most players a room takes'] },
  sockets: { value: 5_010, file: LOAD, says: ['167 rooms of 30 seats, 5,010 sockets'] },
  /** The one run over the limit of 100 ms, never explained. */
  missed: { value: 137, file: LOAD, says: ["**Run A's 137 ms is not explained.**"] },
  limit: { value: 100, file: LOAD, says: ['p99 from command to fan-out under 100 ms'] },
  spoiled: {
    value: 3,
    file: LOAD,
    says: ['two handoff runs and one steady run were lost to it'],
  },
  notProduction: { value: 0, file: LOAD, says: ["**They are not the VPS's.**"] },
  /** The bake-off: the slowest hundredth of 2,000 votes cast at once, medians of 12 runs. */
  bun: {
    value: 234,
    file: TRANSPORT,
    says: ['| Burst, 12 runs: median of p50 / p99 | 232 / 322 ms | 161 / 234 ms |'],
  },
  elysia: {
    value: 322,
    file: TRANSPORT,
    says: ['| Burst, 12 runs: median of p50 / p99 | 232 / 322 ms |'],
  },
  effect: { value: 853, file: TRANSPORT, says: ['| 161 / 234 ms | 388 / 853 ms |'] },
  burst: { value: 2_000, file: TRANSPORT, says: ['2,000 sockets in 200 rooms of 10 seats'] },
  bakeRuns: { value: 12, file: TRANSPORT, says: ['(together "12 runs")'] },
  pairedRuns: { value: 20, file: TRANSPORT, says: ['then 20 runs of Elysia and Bun alone'] },
  pairedWins: { value: 13, file: TRANSPORT, says: ['Bun was faster in 13 of 20'] },
  /** Sessions the simulator plays every night. */
  nightly: {
    value: 10_000,
    file: '.github/workflows/nightly.yml',
    says: ["SEEDS: ${{ inputs.seeds || '10000' }}"],
  },
  /** The session that found a fault nobody had planted. */
  found: {
    value: 2035,
    file: 'packages/room-core/test/sim.test.ts',
    says: [
      'seed 2035: a repeated vote the room cleared since leaves no card in the view of its sender',
    ],
  },
  /** What a crash may lose: the wait before a change is saved, in ms. */
  unsaved: { value: 250, file: LIMITS, says: ['snapshotDebounceMs: 250'] },
  /** The live rooms' table, which PostgreSQL empties when it crashes itself. */
  unlogged: { value: 0, file: 'docs/v9/ARCHITECTURE.md', says: ['`room_snapshot` (UNLOGGED)'] },
} as const satisfies Record<string, Figure>

/** The session the page opens with: a hostile network, a server swap, and a vote the planted bug miscounts before it. */
export const OPENING_SESSION = 303

/** The files a reader can follow, under the repository's address. */
export const sources = {
  project: 'packages/room-core/src/project.ts',
  rules: 'packages/room-core/src/room.ts',
  purity: 'packages/room-core/test/purity.test.ts',
  simulator: 'packages/room-core/src/sim',
  rooms: 'apps/api/src/db/rooms.ts',
  transport: TRANSPORT,
  load: LOAD,
  agents: 'AGENTS.md',
} as const
