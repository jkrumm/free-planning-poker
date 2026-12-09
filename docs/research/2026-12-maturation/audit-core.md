# Audit: packages/room-core (domain model, language, runtime, hot path)

Commit 6987e004168d3c338615364a3f420142e5ce7e18 (branch maturation-2026-12, whose only change on top is this folder). Read-only: nothing in the repository changed but this file.

What I ran: `rg`, `cat`, `sed`, `git log` over the repository; the fallow JSON in `/Users/jkrumm/maturation-snapshots/fpp-2026-12/fallow-base/`; `coverage/unit-junit.xml` and `coverage/lcov.info` of the clean worktree `/tmp/fpp-mat-wt` (the baseline run); two small Bun scripts outside the repository (`/tmp/fpp-audit-bench/bench.ts`, `leak.ts`) that import the worktree's room-core source: a micro-benchmark of the vote path and one schema probe. Raw benchmark figures: `/Users/jkrumm/maturation-snapshots/fpp-2026-12/audit-core-bench.txt` (local, not a live host). No live production or beta figure was taken, so there is no `audit-core-live.md`.

## 1. Summary, ranked by simplification gained against risk

| Rank | Finding | Change | Risk, size |
|-|-|-|-|
| 1 | 19 value and type exports of `/server`, 6 values of `/view`, 6 values of `/sim` and the whole `export type * from './state.ts'` have no consumer through the entry (Q6) | P1: delete them from the entry files, and the two doc lines that list them | low, S |
| 2 | The property test asserts (e), (g) and (h) by hand, then `check()` asserts a superset of them as (j) | P2: delete the three hand checks | low, S (test only) |
| 3 | "Every active player has a card" is written twice: `poker.decide.ts:41-47` (auto reveal) and `view.ts:108,115` (`everyoneVoted`) | P3: one function in `poker/poker.evolve.ts` | low, S |
| 4 | The current-round and active-topic lookups are written 11 times inside room-core | P4: one non-throwing selector each | low, S |
| 5 | `packages/table/src/contract.ts:86-96` redeclares `SeatStatus` (`view.ts:64-71`) and `Outcome` (`summarize.ts:10`) | P5: re-export room-core's | none, S (types) |
| 6 | `apps/room/src/features/topics/topics.rules.ts:11-17` recounts open topics as `kernel.evolve.ts:31-32` does | P6: use room-core's `openTopics` through `/view` | low, S |
| 7 | `RuntimeAction` member `'fx'` is never produced; `isRecord` is defined in both `runtime.ts:160` and `snapshot.ts:46` | P7: delete the member, import one `isRecord` | none, S |
| 8 | `apps/api/src/ws/edge.ts:154-157` validates every outgoing frame with Zod: about 30 times the cost of the JSON it sends, and it lets a leaked card through (verified) | P8: delete the check (owner's call: rule `transport.md` names it) | medium, S |
| 9 | The pre-name-rules seat-name branches (`runtime.ts:704-706`, `project.ts:15-18`) are a migration of 2026-12-09 that production v9 never needs | P9: delete after the cutover, or once no beta snapshot predates 2026-12-09 09:47 UTC (owner's call; unverified on the beta) | low, S |
| 10 | `hello.lastSeq` is sent and never read, `hello.embed` neither sent nor read, `hello.build` sent and never read | protocol change: the owner's call; reported, not proposed | - |

Defects that need new code, reported and not proposed: D1 the outgoing check does not hold invariant 4 (rank 8); D2 the telemetry event `seat_left` counts both a deliberate leave and a hold that ran out; D3 the rule "a gone player who comes back to a full table becomes a spectator" (`runtime.ts:391-396`) is never executed by the unit tier, 50 room seeds and 100 client seeds included; D4 the rule "a full table seats a newcomer as spectator" lives in the runtime twice (`runtime.ts:720-727`, `388-397`), outside `decide`.

The hot path is cheap and already does per-event work once: no per-recipient projection exists on the event path. A vote costs the reducer 3 to 5 µs; the outgoing Zod check on the `evt` and `ack` frames costs more than the reducer (Q7).

## 2. Answers

### Q1. Modules: owner or bag, and rules written twice

| Module | Owns | Verdict |
|-|-|-|
| `protocol/` (types, schema, names) | the wire contract; `names.ts:148-157` and `schema.ts:388` make tsc prove the three agree | owns |
| `kernel/` | seats, roles, presence, settings, access, topic queue; decide and evolve | owns |
| `poker/` | the activity: votes, reveal, countdown, timer, final; `evolveRounds` shared by server and view | owns |
| `room.ts` | composition: `initialState`, `decide`, `evolve`, `step` | owns |
| `project.ts` | redaction (`project`, `publish`, `tookBack`) | owns |
| `view.ts` | `evolveView`, `withOwnVote`, then six selectors and two status rules for the UI | closest to a bag; `roundStatus` restates a decide rule (below) |
| `state.ts` | server-only types | owns (types) |
| `runtime/` | sockets, seats' secrets, room lifecycle (`runtime.ts`), ports, limits, snapshot envelope | owns (Q3) |
| `result.ts` | the result contract | owns |
| `summarize.ts` | one revealed round in figures | owns; client-side only (table, room) |
| `notices.ts` | notices and cues between two views | owns; client-side only |
| `keys.ts` | typed keys to a card | owns; one consumer (`apps/room`) |
| `names.ts`, `values.ts`, `decks.ts` | name rules, value objects, decks | own; `values.ts:66-80` `parseV1Address` is cutover-only (used by `apps/api/src/core/import-v1/plan.ts:11`) |
| `csv.ts`, `paste.ts` | topic import from text and tracker CSV | own |
| `check.ts` | the whole-state invariants | owns |
| `*.entry.ts` | the public surface | bags of re-exports carrying dead members (Q6) |
| `sim/` | simulator, in-memory adapters, bots, invariants, `playScript` | owns; `sim/bots.ts` (420 lines) speaks the protocol as a second client beside `room-client` (Q8) |

Rules written twice (file:line, each read):

1. Every active player has a card: `poker/poker.decide.ts:41-47` (`allActiveVoted`, drives auto reveal) and `view.ts:108,115` (`roundStatus.everyoneVoted`, whose comment at `view.ts:87` points at the first). A variant in `packages/room-client/src/bots.ts:121-124` (load bots; counts votes against active players).
2. The current round: `poker.decide.ts:22-26`, `view.ts:42-46`, `notices.ts:58-59`, `poker.evolve.ts:125`, `check.ts:61`, `runtime.ts:331`, `714`, `836`; outside the core `room-client/src/client.ts:260,681,707`, `packages/table/src/table.tsx:210`, `feel.ts:33`, `apps/room/src/features/settings/room-settings.tsx:26`, `apps/site/src/components/landing/insights.ts:80`.
3. The active topic: `kernel/kernel.evolve.ts:28-29` and `view.ts:51-52` are the same function under two names; also `sim/scenario.ts:90`, `apps/api/src/db/store.ts:86`.
4. Open topics against `LIMITS.openTopics`: `kernel.evolve.ts:31-32` and `apps/room/src/features/topics/topics.rules.ts:11-17`.
5. The seat status and outcome types: `view.ts:64-71`, `summarize.ts:10` and `packages/table/src/contract.ts:86-96`.
6. A full table seats a newcomer as spectator: decided in the runtime, twice (`runtime.ts:720-727`, `388-397`), not in `decide` (D4).
7. Small copies: `isRecord` in `values.ts:36`, `decks.ts:36`, `runtime.ts:160`, `snapshot.ts:46` (and six outside); the UTC day in `runtime.ts:181` and `apps/api/src/core/visitor.ts:4`; the frame limit as `runtime/limits.ts:33` and `apps/room/.../topics.rules.ts` `BATCH_MAX = 15_000`; the presence-to-word map twice in apps/room (`table-entry.ts:60-76`, `shell/people-rail.tsx:20-25`), outside this audit's scope.

### Q2. Words with two meanings

| Word | Meanings, and where each lives |
|-|-|
| seat | a participant record, spectators included (`protocol/types.ts:30`, ARCHITECTURE.md:103 "One participant"); a player slot of the cap of 30 (catalogue `app`: "All {max} player seats are taken"); joining ("Take a seat"); the sockets of a seat (`runtime.ts:148` `seated`, phase `'seated'` `runtime.ts:122`, function `seated()` `:854`); the seats not gone (`kernel.evolve.ts:21` `seatedIn`) |
| member, person, participant | no word in code; docs say participant (ARCHITECTURE.md:103) and member (invariant 14, :22); the UI says "People" for seats (catalogue `app`) |
| room | the API's numeric id as text (`ports.ts:23` `RoomKey`); the address (`values.ts` `parseSlug`); the name, access and settings (`RoomInfo`); a loaded room (`runtime.ts:139` `Live`). "Room name" means the display name in the state (`RoomInfo.name`, `names.ts:57` `parseDisplayName`, set by `room.setTitle` and published as `room.titleChanged { name }`) and a booked address in `values.ts:56` `parseRoomName` (used by `apps/api/src/app/rooms.ts:169,284`): one value has four words (name, title, display name, room name) and one word has two values |
| round | one attempt of a topic with its own id (`state.ts:24`); the room-wide counter `no` the UI shows as "Round {no}", raised by every attempt (`poker.decide.ts:90`); `RoundStatus.phase` has `'countdown'`, which is no round state (`view.ts:81` against `types.ts:16`) |
| topic | a queue entry with state queued, active, done or skipped (`types.ts:15`); "decided" is `final`, independent of done: a topic can be decided while still active (`poker.settle`) |
| reveal | the seat command, immediate (`poker.decide.ts:151-157`); auto reveal, which starts a countdown (`startCountdown`); `poker.cancelReveal` cancels a countdown, not a reveal (event `poker.countdownCancelled`, UI "Cancel the reveal") |
| reset, revote | two commands, one rule: both return `nextAttempt` (`poker.decide.ts:163-171`); on a revealed round they are identical, reset also works while voting. UI "Reset the round" and "Vote again"; settings' "Reset to defaults" is a third reset |
| away | presence `away`: every socket of the seat says its page is hidden (`runtime.ts:583-587`); the UI's "Your seat was given up while you were away" (`apps/room/src/shell/status.tsx`) means the seat is gone |
| left | event `seat.left`: a deliberate leave that removes the seat (`kernel.evolve.ts:69-71`); the word shown for presence `gone` (`people-rail.tsx:24`, `table-entry.ts:70-71`); the notice `'left'` for a leave or a hold that ended (`notices.ts:66-76`); telemetry `seat_left` for both (`runtime.ts:281` and `:370-371`, D2); protocol.md:152 "a gone seat leaves the table" |
| reconnecting | presence of another seat whose sockets are lost (`types.ts:13`); this tab's own connection state (`room-client/src/client.ts:36,493`, UI "Connection lost. Reconnecting…") |
| gone | presence `gone`: the seat stays in the state and its token stays valid; client status `gone`: this tab's seat ended (ARCHITECTURE.md:401) |
| hold | the timers of a lost seat (`runtime.ts:151`, `limits.ts:27` `holdMs`); an address's hold of three or six months (ARCHITECTURE.md:147-149); a tab's mark of sitting in a room (`apps/room/src/shell/use-room.ts:60` `holds`) |
| grace | the 3 s before a lost seat turns reconnecting (`limits.ts:25`); the 30 s SIGTERM grace of the compose file (ARCHITECTURE.md:317) |
| claim | a process taking a room's ownership (`ports.ts:100` `RoomStore.claim`); taking a free address in `room_slug` (ARCHITECTURE.md:158, invariant 17); a seat taken back by name, "reclaim" in the simulator (`runtime.ts:700`, `sim/invariants.ts`) |
| owned, owner | process ownership (`ports.ts:96` `Ownership`, `room_snapshot.owner`); the command namespaces (`protocol/names.ts:18` `OWNERS`); "Nobody owns a room" (ARCHITECTURE.md:123, invariant 14) |
| cold room | one meaning: the row and open topics when no live snapshot is readable (`ports.ts:61-76`, `room.ts:39-41`, `runtime.ts:414-432`) |

Renaming is not a deletion; these are input for the owner and for the glossary, not proposals.

### Q3. runtime/runtime.ts

What it owns, by line range: applying a step and its effects (220-342: `commit`, `apply`, `after`, `run`, `elapsed`, `startTimers`); presence of lost seats (344-397: `holdSeat`, `back`, `reactivate`); room lifecycle (399-531: `start`, `load`, `dirty`, `save`, `lose`, `release`, `idle`); connections (533-597: heartbeat, `forget`, `refuse`, `send`, `strike`, presence by sockets); seats and the lock (599-762: `welcomeSeat`, `mint`, `secretOf`, `reseat`, `resume`, `admitted`, `pauseOf`, `enter`, `onHello`); frames (764-905: `onCommand`, `tellHeld`, `onFx`, `seated`, `receive`); the public object (907-992). Every part reads and writes the same closure state (`conns`, `rooms`, `claiming`, `releasing`, `addresses`, lines 197-204), so a split along these lines needs a shared context object passed to each part: a new seam, which this cycle does not add. No split is proposed; the pure helpers at the top (`base64url`, `utcDay`, `removedCode`, `writesThrough`) are already outside the closure.

Dead or unreachable: `RuntimeAction` `'fx'` (`ports.ts:137`) is never passed (the actions used are at `runtime.ts:208-892`; `onFx` failures are labelled `'cmd'` by `receive`, `:892`). The second name form in `enter` (`runtime.ts:704-706`) is identity for every name minted under the rules (P9). `options.faults.voteAnyRound` (`:81`, `:792-793`) is test-only code in production, kept: it is the only proof that the checker catches a broken round-id check (`test/sim.test.ts`, fault test). Not dead but never executed in the unit tier (lcov of the baseline run): 215-216, 249-251, 334-339, 391-396 (D3), 479-480, 685, 727, 744-750, 807-808, 901-903, 968-973; 617 of 654 lines are covered.

Above fallow's thresholds (`fallow-base/he.json`; thresholds cyclomatic 20, cognitive 15, CRAP 30, size 60): only on CRAP, which fallow computes from estimated coverage (`coverage_model: static_estimated`): `enter` :696 (cyclomatic 16, cognitive 13, CRAP 71.3), `admitted` :673 (12, 13, 43.1), `seated` :854 (12, 7, 43.1), `onHello` :735 (11, 11, 37.1), `receive` :881 (11, 11, 37.1), `after` :277 (10, 10, 31.6), the command callback at `:804` (10, 8, 31.6). None exceeds the complexity thresholds; the measured coverage of the file is 94 %, so these are estimation artefacts, not work. The core's real hot spots by complexity are elsewhere: `check` (check.ts:24, 49/74), `decideKernel` (kernel.decide.ts:57, 41/44), `decidePoker` (poker.decide.ts:124, 35/43), `refFromUrl` (paste.ts:40, 36/35): each is one switch over a closed set and splitting it relocates branches without removing any.

### Q4. runtime/ports.ts

Members nobody calls: none. Every member is called in `runtime.ts`: Transport `send` (574, 542, 778), `subscribe` (607), `unsubscribe` (555, 654), `publish` (227, 851), `close` (569); Clock `now`, `schedule`, `cancel` throughout; IdSource `newId` (206, 273), `bytes` (622); Secrets `hash` (625, 634); RoomStore `claim` (455), `write` (477), `release` (516); History `room` (267), `round` (311), `decision` (315), `estimatingDay` (773); RuntimeTelemetry `failure` (208), `closed` (570), `command` (804), `fanout` (227), `rejected` (787, 864), `resumed` (669), `event` (278-281, 371, 383, 458, 503, 514), `roomEnded` (502, 513), `handoff` (986). One union member is never produced: `RuntimeAction` `'fx'` (P7).

Ports implemented only by tests: none. Production adapters: `apps/api/src/ws/bun.transport.ts` (Transport), `ws/clock.ts` (Clock), `app/system.ts:4-10` (IdSource, Secrets), `db/store.ts` (RoomStore), `db/history.ts` (History), `telemetry.ts:63` (RuntimeTelemetry); in-memory ones in `sim/adapters.ts`.

A port apps/api implements twice: none in `apps/api/src` (`app/rooms.ts:38,60` consumes `IdSource`, it does not implement it). Named port types no consumer imports (`RoomClaim`, `RoundCounters`, `RuntimeAction`, `CommandInfo`, `CommandOutcome`) reach adapters structurally; they ride `export type * from './runtime/ports.ts'` and cost nothing.

### Q5. The protocol

Nothing nobody sends or handles. All 19 seat commands have a sender outside the core (for example `topic.remove` in `apps/room/src/features/topics/topic-editor.tsx`, `room.setTitle` in `features/address/display-name.tsx`, `seat.setPresence` in `room-client/src/client.ts`); all 6 server commands are issued by the runtime (`seat.join` 721, `seat.setConnection` 361, 367, 389, 954, `room.setAccess` 939, `room.setSlug` 966, both timer commands 325); all 23 events have a case in `evolveKernel` or `evolveRounds`, which both server and client run; both fx are sent (`apps/room/src/table-entry.ts`, `features/round/missing-seats.tsx`).

Version negotiation: none to carry. `PROTOCOL_VERSION = 1` (`names.ts:15`); `hello.v` is compared for equality (`runtime.ts:736`), no table of versions. Fields of `hello` the server never reads: `build` (sent by `client.ts`), `lastSeq` (sent by `client.ts:373` and `sim/bots.ts:140`; every `welcome` carries the full view, `runtime.ts:608-618`), `embed` (no sender, `schema.ts:285`). Removing a field is a protocol change: the owner's call.

Validation twice: inbound, once (`runtime.ts:737, 782, 843`); the client validates nothing (it imports `/types` only, `room-client/src/client.ts:7-26`); `decide` re-checks meaning only (a card of the round's deck, `poker.decide.ts:140`), which no schema can. Outbound, twice: tsc proves schema and type equal (`schema.ts:388`), and `apps/api/src/ws/edge.ts:154-157` parses every frame again at run time. The schemas are plain `z.object` (none strict), and `encode` stringifies the original frame, not the parsed one: `ServerFrameSchema.safeParse` of a `poker.voted` frame carrying `card` succeeds (`/tmp/fpp-audit-bench/leak.ts` printed `{"success":true}`), so that frame would be sent whole. Invariant 4 is held by `publish` (`project.ts:61-68`) and the tests, not by this check (D1).

### Q6. Entry exports nobody imports

Method: every `import`/`export … from '@fpp/room-core/<entry>'` in the repository (docs, `node_modules`, `.next`, `fpp-analytics` excluded) parsed by name, plus dynamic imports (only `/types`, in two apps/room tests) and room-core's own tests and scripts, which import `src` files directly except `test/sim.test.ts:7`, `test/runtime.test.ts:15-25`, `scripts/sim.ts:10` (through `sim.entry.ts`). fallow's dead-code report names nothing in room-core (0 of its 49 unused exports), because each name is used inside the package; the leads here come from the entry maps.

- `/server` (`server.entry.ts`): no consumer for `decide`, `evolve`, `publish`, `check`, `StepResult`, `buildDecidedResult`, `buildRevealedResult`, `ResultInput`, `StoredResultInput`, `parseTopicLine`, `parseTopicLines`, `refFromUrl`, `SOCKET_CLOSE`, `base64url`, `utcDay`, `exportSnapshot`, `importSnapshot`, `SNAPSHOT_VERSION`, `SeatSecret`, nor any type of `export type * from './state.ts'` (line 24). Used: `createRoomRuntime`, `DEFAULT_SETTINGS`, `initialState`, `step`, `project`, `buildDecidedFromCounts`, `buildRevealedFromCounts`, `RUNTIME_LIMITS`, `AccessChange`, `RoomRuntime`, `RuntimeOptions`, `RoomSnapshot` and the port types. `SOCKET_CLOSE`, `base64url` are not referenced outside `runtime.ts` at all, tests included.
- `/view`: no consumer for `buildDecidedResult`, `buildRevealedResult`, `parseTopicLines`, `refFromUrl`, `MISSING_AFTER_MS`, `NOTICE_BURST_MS` (the two constants are read by room-core tests through `src/view.ts`, `src/notices.ts`) and the types `ResultInput`, `RoundStatus`, `SeatState`, `SeatStatus`, `Cue`, `NoticeContext`, `NoticeEffect`, `PokeNotice`, `SeatNotice`.
- `/sim`: no consumer for `generator`, `uuidv7`, `BOT_KINDS`, `createBot`, `WRONG_CODE`, `foreignCards` and the types `SeededClock`, `Random`, `Scheduler`, `TelemetryRecorder`, `Link`, `Observer`, `Bot`, `BotKind`, `BotWorld`, `Checker`, `Stats`, `ScriptFx`, `SimOptions` (`replayCommand`, `simulate`, `SimResult`, `sha256` are used by room-core's own test and script through the entry).
- `/types`, `/protocol`: many names are unused by name (all schemas but `ServerFrameSchema`, `SettingsSchema`; `OWNERS`, `NACK_REASONS`, `pauseReason`, `parseCard`, `parseSeatIndex`, `sameAccessCode` and most protocol types), but they ride `export *` of whole modules; cutting them means listing names by hand, which adds a list. Not proposed.

### Q7. The hot path

Per vote, on the server (`runtime.ts` and `room.ts`): `JSON.parse` and one inbound Zod parse (`:782`); `step`: a scan of the applied log of up to 256 keys (`room.ts:169`), `decide` (seat find, round find, card find), then `decide` evolves the primary events to ask `followPoker` (`room.ts:132`) and `step` evolves the same events again (`room.ts:176-181`): two evolves of one vote, each copying the rounds array and the round's votes; with auto reveal on, `allActiveVoted` is players times votes (900 comparisons at 30); the applied log is copied twice (`room.ts:184`). Then one `evt` frame built and published once (`runtime.ts:226-227`): `encode` runs Zod and `JSON.stringify` once and Bun fans the one string out to every subscriber (`bun.transport.ts:45-46`); one `ack` (`:822`) and one `own` per other tab of the voter (`:823`), each encoded; the snapshot is debounced to one write per 250 ms (`runtime.ts:466-473`) and the store keeps one write in flight per room (`apps/api/src/db/store.ts:3-5`).

No projection per recipient per event exists: `project` runs only in `welcomeSeat` (`runtime.ts:615`), once per socket that joins or resumes.

Measured locally (`audit-core-bench.txt`; 30 players and 20 spectators; ranges over runs): a vote's `step` 3 to 5 µs (auto reveal adds about 2 µs, all in `allActiveVoted`); one `evolve` 0.25 µs, so the second evolve is about 5 % of a step; Zod plus JSON for the `evt` frame about 2.3 µs against 0.08 µs for JSON alone, about 30 times; a `welcome` costs 45 to 97 µs in Zod against 4 to 20 µs in JSON (5.7 KB with one topic, 29 KB with 200); `project` about 5 µs a seat; a snapshot's JSON 13 to 25 µs for 15 to 38 KB, of which the applied log is 3 KB. So a 30-seat room pays per vote about 4 µs of reducer and about 5 µs of outgoing validation (`evt` and `ack`) before Bun's fan-out; the validation is the largest piece of room-core-adjacent work on the vote path, and it guards nothing tsc does not (Q5). Work that could be once per event instead of per seat: none on the server. On each client, `packages/table/src/table.tsx:565` calls `seatStatus` per seat, and each call finds the current round again (`view.ts:129`): microseconds per render, not proposed.

### Q8. The simulator and the property tests

| Suite | Time in the baseline run | Holds that nothing else does |
|-|-|-|
| `room-core/test/properties.test.ts` (1,000 generated sessions) | 3.30 s | (a) secrecy for every seat after every reducer step; (f) the fold of published events over a view equals `project` for every seat after every step; (b), (c), (d) idempotence probes; (i) a result names no seat; (k) evolve never throws on what decide produced. (e), (g), (h) are a subset of (j), `check()` (P2) |
| `room-core/test/sim.test.ts` (50 seeds) | 4.09 s (3.68 s the seeds) | the runtime under a lossy network: seq per room and per socket, the 3 s grace, token bucket, fx limit, device id and access code never leaking, reseat secrecy, a deploy handoff, wrong codes, spammer and sleeper bots, the planted fault, 1,000 resume probes |
| `room-client/test/sim.test.ts` (100 seeds) | 0.86 s | the real client (resend of pending commands with their ids, the own-vote overlay, effects' TTL, two tabs, storage) on the same runtime, network and checker |

Overlap: "a caught-up view equals `project`" is asserted three times (properties (f) per step, `sim/invariants.ts:394-405` for room-core's bots, `room-client/test/sim.test.ts:36` for real clients), and `room-client/test/sim-harness.ts` reuses room-core's runtime, network, scheduler and `checker`. `sim/bots.ts` re-implements a client (hello, resume with token and `lastSeq`, gap means reconnect, resend after welcome) beside `room-client/src/client.ts`. Merging them means room-core's simulator driving room-client's client, which the arrow table forbids (room-core imports nothing): moving the bot world into room-client is an L change across two packages and is not proposed tonight.

## 3. Findings and proposals

### P1. Delete the dead entry exports

- There: Q6 lists, with the methods above.
- Change: in `server.entry.ts` drop `decide`, `evolve`, `publish`, `check`, `StepResult`, the two `build…Result` builders, `ResultInput`, `StoredResultInput`, the paste line (line 17), `SOCKET_CLOSE`, `base64url`, `utcDay` from line 18, line 22 and the `SeatSecret` type of line 23, and line 24; in `view.entry.ts` drop `MISSING_AFTER_MS`, `NOTICE_BURST_MS`, `buildDecidedResult`, `buildRevealedResult`, `ResultInput`, `parseTopicLines`, `refFromUrl`; in `sim/sim.entry.ts` drop `generator`, `uuidv7`, `BOT_KINDS`, `createBot`, `WRONG_CODE`, `foreignCards`; un-export `SOCKET_CLOSE`, `base64url`, `utcDay` in `runtime.ts`. Correct the lines that list them: `.claude/rules/pure-core.md` (what leaves the package), `docs/v9/protocol.md:325`. Unused types can go in the same pull request or stay: they ship no code.
- Must not change: every name in the "used" lists of Q6; `test/bundle.test.ts:47-51` still finds `function decide` in the server bundle, because `step` (still exported) calls it.
- Risk low, size S. A consumer a later row adds re-adds one line.
- Proof: `make check-fast` (tsc over every package fails on a removed name still imported; bundle test; boundaries).

### P2. Delete the property test's copies of check()

- There: `test/properties.test.ts:492-504` assert (e) 30/20 seats, (g) at most one active topic and every round's topic, (h) no decision without a revealed round; `check.ts:32-33, 56, 74, 104-105` assert the same or stronger (exactly one active topic), and line 506-508 runs `check()` as (j) on the same state.
- Change: delete lines 492-504; keep (j). Rename nothing else.
- Must not change: `RUNS = 1000`, the generator, (a), (b)-(d), (f), (i), (j), (k).
- Risk low (a failure that (e), (g) or (h) caught also fails (j)), size S, tests only.
- Proof: the same suite, plus one red check by hand before merging: plant `fail` cases from (e), (g), (h) as state mutations and see (j) fail.

### P3. One rule for "every active player has a card"

- There: `poker.decide.ts:41-47` and `view.ts:108,115`.
- Change: move `allActiveVoted` into `poker/poker.evolve.ts` (already imported by `view.ts:8`), typed over `{ seats }` and a round with `votes`; `decide` and `roundStatus` call it.
- Must not change: away, reconnecting and gone players never block; spectators never count; false with no active player; the `/view` bundle holds no `decide…`, `step`, `followPoker`, `project` (`bundle.test.ts:22-28`).
- Risk low, size S.
- Proof: `test/status.test.ts`, the auto-reveal tests of `test/room.test.ts`, the property suite, `bundle.test.ts`.

### P4. One current-round and one active-topic selector inside room-core

- There: Q1 items 2 and 3, the room-core lines.
- Change: `view.ts` exports `activeTopicOf` as `kernel.evolve.ts`'s `activeTopic` under the old name; one non-throwing `roundOf(activity, id)` beside `evolveRounds` replaces the finds in `runtime.ts:331, 714, 836`, `notices.ts:58-59`, `poker.evolve.ts:125`, with `currentRound` in `view.ts` and `poker.decide.ts` built on it. Callers outside room-core stay as they are (they tolerate a missing view, `client.ts:260`).
- Must not change: the early returns of `runtime.ts:332` and `:837` on a missing round (keep them non-throwing); `currentRound` still throws where it throws now.
- Risk low, size S.
- Proof: `make check-fast` (runtime, room, property, simulator suites).

### P5. The table contract re-exports room-core's types

- There: `packages/table/src/contract.ts:86-96` against `view.ts:64-71` and `summarize.ts:10` (identical unions).
- Change: `export type { SeatStatus } from '@fpp/room-core/view'` and the same for `Outcome` (add `Outcome` to `view.entry.ts`'s type line). `contract.ts` already imports room-core.
- Must not change: the table's look (types only), `apps/arena/src/messages.ts:49,59` exhaustive records.
- Risk none, size S.
- Proof: `tsc` in `make check-fast`.

### P6. apps/room counts open topics with room-core's rule

- There: `apps/room/src/features/topics/topics.rules.ts:11-17` and `kernel.evolve.ts:31-32`.
- Change: export `openTopics` from `view.entry.ts` and write `placesLeft` as `Math.max(0, LIMITS.openTopics - openTopics({ topics }))` (or pass the view).
- Must not change: never below zero; queued and active count, done and skipped do not.
- Risk low, size S.
- Proof: `apps/room/src/features/topics/topics.rules.test.ts`.

### P7. Two small deletions in the runtime

- There: `ports.ts:137` (`'fx'` never produced, Q3); `runtime.ts:160-161` repeats `snapshot.ts:46-47`.
- Change: drop `'fx'` from `RuntimeAction`; export `isRecord` from `snapshot.ts` (not from an entry) and import it in `runtime.ts`.
- Must not change: the actions the runtime records. Check first that `apps/api/src/telemetry.ts` maps no `'fx'` (a grep at this commit found none).
- Risk none, size S. Proof: `tsc`, `test/runtime.test.ts`.

### P8. Delete the outgoing schema check (owner's call)

- There: `apps/api/src/ws/edge.ts:153-158`; required by `.claude/rules/transport.md` ("validate outgoing frames yourself"). It costs about 30 times the JSON it guards (Q7), runs on every `evt`, `ack`, `own` and `welcome`, cannot catch an extra field such as a leaked card (Q5), and tsc already proves the shapes (`schema.ts:388`).
- Change: `encode` becomes `JSON.stringify(frame)`; drop the rule's line; drop `ServerFrameSchema` from the `/protocol` import of `edge.ts`.
- Must not change: what reaches a socket (the same JSON); the redaction in `publish`. What is lost: a throw on a value-level refinement (a name over 32 characters, a label over 8) that tsc cannot see; today such a throw inside `commit` (`runtime.ts:227`) would leave the state committed and the rest of the step's events unpublished, so the check also carries a hazard.
- Risk medium (removes a guard), size S.
- Proof: the transport contract suite `apps/api/test/contract/transport.server.test.ts` (redaction, fixtures) in `make check`, `test/protocol.test.ts` (fixtures parse) in check-fast.

### P9. Delete the pre-rules seat-name reads (time-gated, owner's call)

- There: the name rules landed on 2026-12-09 (`b1f6f7c0`, `6404ea77`). Every seat name minted since passes `parseSeatName` (`schema.ts:45`), for which `normaliseSeatName` and `cleanSeatName` are identities, so `runtime.ts:704-706` reduces to `candidate.name === hello.name` and `project.ts:15-18` (`readSeat`) returns the seat unchanged. Seat names live only in live snapshots, never in history (ARCHITECTURE.md:350), and production v9 starts after the cutover, so production never holds a pre-rules seat name.
- Change: after the cutover (or once the beta holds no snapshot written before 2026-12-09 09:47 UTC: unverified, a room in continuous use keeps its snapshot), replace the two-form match with equality and drop `readSeat`.
- Must not change: `apps/room/src/shell/use-room.ts:73` (a device's stored name is permanent: the client keeps cleaning it); `readNames` for display names (room rows persist); `storedSeatName` in the schema (a protocol shape).
- Risk low, size S.
- Proof: `test/runtime.test.ts` (reclaim by name), `test/names.test.ts`, the simulator.

### Defects (new code; reported, not proposed)

- D1. The outgoing check passes a frame with fields its schema lacks (Q5, verified). Either delete it (P8) or make the frame schemas strict: new code and the owner's call.
- D2. `seat_left` is recorded for a `seat.left` event (`runtime.ts:281`) and for a hold that ends in `gone` (`runtime.ts:370-371`): a count of leaves mixes deliberate leaves with lost connections.
- D3. `reactivate`'s demotion to spectator (`runtime.ts:391-396`) is never executed in the unit tier (lcov 0 hits; 50 room and 100 client seeds included).
- D4. The full-table fallback to spectator is a room rule decided in the runtime (`runtime.ts:720-727` and `388-397`); moving it into `decideKernelServer` changes `test/room.test.ts:70-99`, so tests and code would move in one step.

## 4. Order, each pull request alone

1. P2 (tests only).
2. P7.
3. P1 (after P7, which touches `runtime.ts` exports too; independent otherwise).
4. P5.
5. P3.
6. P4 (after P3: both touch `poker.evolve.ts` and `view.ts`).
7. P6 (after P1: both touch `view.entry.ts`).
8. P8, on the owner's word.
9. P9, after the cutover or the beta check.

Each reverts alone: P1 re-adds lines, P2 re-adds assertions, P3 to P7 restore a function's copy, P8 restores `encode`, P9 restores two branches.

## 5. Could not check

- The beta host's snapshots: whether any predates the name rules (gates P9). Not read: the brief keeps live figures out, and nothing here needed one.
- The server tier's coverage of `runtime.ts` (only the unit tier's lcov was read); D3 may be covered by `make check`. Unverified.
- Whether `apps/room`'s "# person here now" counts seats or sockets (Q2): not read.
- The benchmark ran on a loaded host (1-minute load 31 for the first set); the figures are ratios to trust, not budgets.
- fallow's health report scores `runtime.ts` by estimated coverage; I did not rerun fallow with the lcov file.
