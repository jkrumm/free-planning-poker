# packages/room-client

The headless client of a room: one object per room that owns the connection, the seat's view, the commands waiting for an answer and the seat's secret. No React, no DOM. `docs/v9/ARCHITECTURE.md` section Client is the contract; the two figures `connection.svg` and `entry.svg` are `src/client.ts` as a picture.

## Where things are

| Path | Holds |
|-|-|
| `src/client.ts` | `createRoomClient`: the entry (lookup, changed-hands, locked), the connection machine, resume, pending commands |
| `src/ports.ts` | every port: WebSocket constructor, storage, timers, window signals, random, lookup, lock |
| `src/backoff.ts` | the waits as data (`WAITS`) and the full-jitter formula |
| `src/traceparent.ts` | `newTraceparent`: the W3C id of one command, drawn from `ports.random` |
| `src/storage.ts` | `createLocalStore`: every key under `fpp:v9:`, v1 adoption, the list of rooms and its pruning |
| `src/lookup.ts` | `GET /api/rooms/:slug` as a lookup port: the one place that knows that route's JSON |
| `src/bots.ts` | the development bots (entry `@fpp/room-client/bots`, not in the browser bundle); `scripts/bots.ts` is `bun run bots` |
| `test/sim-harness.ts` | the client on the simulator: bots and the view checks over `simWorld` and `simSocket` (`@fpp/room-core/sim`) |

## Rules

- **A command reaches subscribers whole.** An event is applied at once but published once no other has followed for `notifyQuietMs`, at most `notifyWithinMs` late; every other change publishes immediately, with what waits, so a connection lost mid-command shows what arrived. `getSnapshot` is what was published, so a test that serves an `evt` advances its clock before reading.
- **Ports only.** Nothing here names `window`, `localStorage`, `WebSocket` or a timer global, and `src` reads no environment (class adapter). A test passes fakes: `test/support.ts` has a clock, sockets driven by hand; the storage is `@fpp/test-kit/storage`.
- **Import `@fpp/room-core/types` and `/view` only, and types from `/http`** (`import type`). `/protocol` ships Zod and `/server` the rules; `test/bundle.test.ts` holds the built entry to 12 kB gzipped with no `zod`. Frames from the server are checked only for what the client reads: it trusts the server's schema, as the server trusts nothing from a client.
- **The view is the server's.** `evolveView` keeps it, `withOwnVote` adds only the seat's own card (the one the room acknowledged, or the vote still waiting), and only after the seat's own `poker.voted` event is in, so the order of votes stays the server's. An own vote the room drops (`poker.voteCleared`, a switch to spectator) is forgotten, so a resume never asserts it again; one dropped while this tab was away is named by the welcome's `cleared`. Only the tab that sent a vote asserts it; a card learnt from an `own` frame or a `welcome` is shown, never sent. The one optimism is `ownVote` in the state. Another optimistic update is a change of the contract.
- **Tabs share the seat.** A `hello` without a token goes out under the lock port and rereads the stored token first (`connectLocked`); `closeSocket` and the welcome give the lock back.
- **Every loss goes through `closed()`.** The `offline` signal too: it only skips the grace, and the client keeps trying, because the signal can be wrong. A close code decides: terminal (`reload-required`, `kicked`, `gone`, `no-room`), waiting for a person (`locked`; `changed-hands` comes from the lookup before the socket), or a wait and a new socket. A 1000 is final only after the seat's own leave, else a loss like any other. A 4004 after a seat keeps the view until the new welcome. A close of 4004 or 4005 on a socket that never saw a seat ends in `no-room` or `locked` and never loops. A 4005 after a seat is a reseat: the token and the stored code go, and a `hello` with a token carries no code.
- **The password follows the room.** A view of a locked room gives the client its password, one of an open room takes it. A link's or a remembered one refused without a seat or a pause gives way to another one the device holds by then; only an equal one is deleted.
- **A tab forgets only its own token.** `forgetSeat` clears a stored key while it still holds that token. `rejoin` from `no-room` drops the dead room's creation date.
- **Effects are not state of the room.** An `fx` frame becomes an entry of `effects` for `EFFECT_TTL_MS` and is gone; `sendFx` queues nothing and answers `false` inside the room's 2 s per seat.
- **A vote waits, nothing else does.** `poker.vote` and `poker.clearVote` wait out a lost connection. One a socket carried goes again with its id after the welcome; one none carried is replaced by the next of its round (`ok` with `unsent`, which the app's funnel does not count), and is not sent where the welcome already holds what it asks for. Any other command is refused with `offline` and one pending at the loss resolves `lost`. `ownVote.unsent` ends the optimism after `unsentAfterMs`, counted from the oldest vote still waiting or the last welcome, or at once while the status is not `live`: whoever draws or counts votes leaves an unsent one out (`test/sim.test.ts`, a vote on a cut line).
- **Storage values carry a schema version `v`.** A value of another version reads as absent, except `prefs`, which reads every version it ever wrote (`PREFS_VERSIONS`) and writes it back at the current one. Raising a version needs a migration in `storage.ts` and a test with the old shape. v1's keys are adopted where the new key is absent and never deleted.
- **Time is integer milliseconds** wherever a timer is set: the simulator derives UUID v7 ids from the clock.
- **Every cmd frame carries a `traceparent`** made from `ports.random` (`src/traceparent.ts`), once per command and kept across a resend; the ids carry no confidential data and never derive from a vote, name or seat.

## Tests

- `test/client.test.ts`: the machine on a fake clock; add a close code or a status here first.
- `test/sim.test.ts`: 100 seeds of bots (`CLIENT_SIM_SEEDS`; the nightly runs 2000) built on the client at the real runtime under the lossy network, then a calm one. Any caught-up view must equal `project(state, seat)`; keep the default at 100 and a seed near 10 ms. A failing seed: `playBots({ seed })` in `test/sim-harness.ts` replays it, pass `trace` to read the network.
- `test/storage.test.ts` holds the v1 fixture. `test/bundle.test.ts` prints the size.
