# packages/room-core

The room's rules as pure functions, and the protocol every browser and server speaks. Rule `pure-core.md` (what may not be imported or called) and rule `protocol.md` (what a protocol change holds) apply to every file here; `docs/v9/protocol.md` is the exact protocol.

## Where things are

| Path | Holds |
|-|-|
| `src/protocol/types.ts`, `schema.ts`, `names.ts` | the wire types (no Zod), their Zod schemas, the name lists; `tsc` fails on drift between them (`protocol.md`) |
| `src/values.ts`, `src/decks.ts` | value objects: a branded type and its parser, the only constructor; the schemas wrap the parsers |
| `src/kernel/` | seats, roles, presence, settings, access, topics. `kernel.decide.ts` judges, `kernel.evolve.ts` applies; it imports no activity |
| `src/poker/` | the activity: `poker.decide.ts` (rules, follow-ups such as auto reveal, effects), `poker.evolve.ts` (shared by server state and client view) |
| `src/room.ts` | `initialState`, `decide`, `evolve`, `step`: the composition of kernel and activity |
| `src/project.ts` | `project` and `publish`, the only ways out of the server: the vote redaction lives here |
| `src/view.ts` | `evolveView`, `withOwnVote`, selectors |
| `src/notices.ts` | `noticesBetween`, `mergeNotice`, `cuesBetween`: what a change of view says and sounds like |
| `src/result.ts`, `src/paste.ts`, `src/csv.ts`, `src/check.ts` | result contract builders, the paste parser, the CSV reader of tracker exports (its column mapping is its file comment; fixtures in `fixtures/csv/`), the invariants |
| `src/http/answers.ts` | `@fpp/room-core/http`: the types of the HTTP answers the room app, the site and the room client read, types only; `apps/api/test/answers.test.ts` holds them equal to the routes' TypeBox schemas |
| `src/runtime/` | `createRoomRuntime(ports)`: handshake, seat tokens, the lock and its limits, reclaim, resume, presence, heartbeat, snapshots. `ports.ts` holds every port; `limits.ts` the numbers; it reaches the reducer only through `step` and `project` |
| `src/sim/` | `@fpp/room-core/sim`: the seeded clock, scheduler and network, the in-memory adapters of every port, the bots, the invariants (`invariants.ts`), `simulate`, `Moment` (`moments.ts`), what `simulate({ watch })` tells a picture of a run without changing it, `playScript` (`scenario.ts`), which plays the table arena's scripts into frames, and `simWorld` with `simSocket` (`world.ts`), the room and socket of the room app's and the room client's test harnesses. `scripts/sim.ts` is its command line, outside `src` because it reads argv |
| `*.entry.ts` | the entries of `package.json` `exports`. `/types` and `/view` must stay free of Zod and of `decide`, `/rules` (for the site's page on how it is built) of Zod and the runtime: `test/bundle.test.ts` builds them and checks |

## Changing a rule

- A decide file never changes state: it returns `DomainEvent[]` or `{ reject }` with a reason from `NACK_REASONS`. The room changes only in an evolve function (`step` adds nothing but the accepted command's id to `applied`), and `evolveRounds` and `evolveKernel` serve the server's state and a client's view alike, so a change there keeps property (f) (`evolveView` equals `project`) true by construction.
- Time and ids come from `ctx` only. A new id is `ctx.newId()`, called in `decide`, never in `evolve`.
- A new command or event follows `.claude/rules/protocol.md` (schema, names, `docs/v9/protocol.md`, the version) and adds its decide and evolve case, plus a hand-written fixture under `fixtures/v1/` (the v1 files are frozen once v1 is released). `test/protocol.test.ts` names what is missing.
- A second activity is a new directory beside `poker/`; the kernel only learns what `KernelActivity` asks.

## Tests

- `test/properties.test.ts` plays 1,000 generated sessions and asserts properties (a) to (k) after every step. A failure prints `{ seed, path }`; replay with `fc.assert(..., { seed, path, endOnFailure: true })` before fixing, then keep the counterexample as a test in `test/room.test.ts`.
- It is the second most expensive file in `make check-fast` (about 3 s of CPU, more on a loaded host). Grow its generator, not its run count, and keep the run count at 1,000. An assertion that runs after every step compares with `Bun.deepEquals`: serialising two views per step once took four fifths of this file's time.
- `test/room.test.ts` holds the rules one by one; `test/support.ts` gives a room on a seeded clock.
- `test/sim.test.ts` runs 50 simulator seeds (the nightly 10,000); its time is a 10 min hang guard, not a budget, so ordinary host load does not fail it. Keep the seeds at 50 and a seed at most 50 ms of CPU, measured by `bun run sim --seeds 200 --max-ms-per-seed 50`: profile with `bun --cpu-prof` before adding a check that serialises a whole view or snapshot per frame. A failing seed: skill `sim-replay`.
- A runtime rule gets a test in `test/runtime.test.ts`, and an invariant in `src/sim/invariants.ts` when the simulator can break it. A change to the bots, the network or the checker changes every trace: run `bun run sim --seeds 1000` before pushing it.
