# Audit: apps/api server performance (2026-12 maturation)

Commit 6987e004168d3c338615364a3f420142e5ce7e18 (branch maturation-2026-12, docs only on top). Area: the WebSocket path, Postgres, the jobs, the load the server carries. Stance: remove mechanisms, add none; every delete or merge keeps behaviour.

What I ran: reads, `rg`, `git log`, `git cat-file` in the repo; `agw hdx tools` and read-only `agw hdx query` against production ClickStack (raw output and every live figure in `/Users/jkrumm/maturation-snapshots/fpp-2026-12/audit-server-live.md` and `audit-server-live-raw.json`); two micro-benchmarks run with Bun 1.4.5 from `/tmp/fpp-bench-audit` that import the repo's `createRoomRuntime`, `encode` and the Zod schemas read-only (copies: `audit-server-bench.ts`, `audit-server-parse-bench.ts` in the snapshot folder). No build, test, install or deploy ran in the repo. The checkout's `node_modules` is stale (basalt-server 1.9.0 installed against the 1.13.0 pin): basalt-server's source was read from the clean worktree `/tmp/fpp-mat-wt`.

## 1. Summary, ranked by simplification gained against risk

| Rank | Finding | Change | Size | Risk |
|-|-|-|-|-|
| 1 | Every snapshot write, the most frequent statement after the health probe, runs one UPDATE inside BEGIN and COMMIT (`db/store.ts:121-133`) | open the transaction only on release | S | low |
| 2 | The queue write nests a second transaction inside the history row's (`db/history.ts:86-90` around `db/topics.ts:119-121`): a SAVEPOINT pair per queue change, seen live | drop `writeQueue`'s own `transactions.run`; its one caller already holds the transaction | S | low |
| 3 | A history read runs five statements, two of which re-read what `resolveAddress` already joined (`app/rooms.ts:136-166`, `db/addresses.ts:131-137`); the room app re-reads `/summary` three times per change per seat (`apps/room/src/features/summary/use-summary.ts:7,41-42`) | drop the `primaryAddress` read (and `findRoom` once `resolveAddress` selects the name) | S to M | low |
| 4 | `docs/server-reference.md` documents v1's `apps/server`, which master does not have (`docs/README.md:70`); the file lives on `origin/v1` | delete it and its index row | S | none |
| 5 | The two history route handlers are one handler twice (`http/history.ts:242-273` and `283-314`, fallow clone groups of 22, 11 and 8 lines) | one handler factory | S | low |
| 6 | `listHistory` and `listTopics` copy each topic's array for every row (`db/rounds.ts:91,113`): quadratic in rounds per topic | push into the array | S | none |
| 7 | Outgoing frame validation (`ws/edge.ts:154-158`) is about 5 µs of a 14 µs vote (35 to 40 %), and cannot catch a leaked card: the schemas are non-strict `z.object` and `encode` sends `frame`, not `parsed.data` | delete the runtime `safeParse`, keep the contract suite and the compile-time drift check | S | owner's call (rule `transport.md`, `ws/AGENTS.md:11`) |
| 8 | `TopicWithRounds` (`db/rounds.ts:68`) has no reference; four repository functions have only test callers | delete the type; move the test-only functions in a second step | S | none / low |

Not proposals, the owner's decisions: the hourly rollup writes `rooms_active`, `estimators` and `estimators_new`, which no code reads (O1); the health probe's `SELECT 1` is now three quarters of the API's database spans (O2); the room app's summary and insights panels each re-read the same history per seat (O3, cross-area); the load evidence predates today's port of the API to Effect services (Q4).

Defects (section 2, question 7): two maps that grow for the life of the process (`app/rooms.ts:77,79`), and an unbounded wait for a hello on a room that is being released while Postgres is away (`packages/room-core/src/runtime/runtime.ts:454`). No timer, listener or room was found that is never cleared.

## 2. Answers

### Q1. One WebSocket command, end to end

Path (a `poker.vote`):

1. `ws/bun.transport.ts:88-91` hands the text to `runtime.receive`; no per-message allocation in the adapter beyond the call.
2. `runtime.ts:881-905`: length check, `JSON.parse`, phase switch; `seated` (`854-879`) takes a token (allocates a new bucket object per frame, `limits.ts:42-47`).
3. `onCommand` (`781-828`): `CmdFrameSchema.safeParse` (a Zod intersection of the envelope and the command union), then `telemetry.command` (a span, two metric records and two `labelsOf` filters per command when exporting, `packages/telemetry/src/facade.server.ts:214-262`).
4. `step` (`room.ts:166-186`): a linear `applied.includes` over at most 256 keys, decide, evolve (new state objects), then a copy of the 256-key dedupe log per accepted command (`[...next.applied, key].slice(-256)`).
5. `commit` (`runtime.ts:222-234`): per event, one `transport.publish`: `encode` (`ServerFrameSchema.safeParse` plus `JSON.stringify`) **once per room**, then Bun's topic publish writes it to every subscribed socket natively (`bun.transport.ts:45-47`). A `fanout` histogram record per event.
6. `ack` to the sender: one `encode` per recipient (`send`). `own` to the seat's other tabs: one `encode` per tab. The first vote of a seat per UTC day adds one `history.estimatingDay` (a `visitor_day` insert, through one queue shared by all rooms, `db/history.ts:25,141-144`).
7. `dirty` schedules one snapshot write 250 ms later on the clock's heap (`runtime.ts:466-473`); the store coalesces to one write in flight and the newest waiting per room (`db/store.ts:144-158`).

Queueing: `core/serial-queue.ts` orders each room's writes (snapshots in `store.ts`, history in `history.ts`); it holds one promise tail per key and deletes it when the queue drains (`serial-queue.ts:16`). `core/holds.ts` holds only constants (hold periods, snapshot TTL 6 h); it queues nothing.

What a vote costs in a 30-seat room, measured with the runtime and real `encode` on ports that do no I/O (6,000 votes, four runs, `audit-server-bench.ts`):

| | With `encode`'s validation | Without |
|-|-|-|
| Runtime CPU per vote | 13.7 to 14.8 µs | 9 to 10 µs |
| Of it in `encode` | 5.2 to 5.3 µs | 0.3 µs |
| Frames encoded per vote | 2 (one publish, one ack) | 2 |
| Bytes encoded per vote | 174 | 174 |

Parse and validate, per call (`audit-server-parse-bench.ts`, two runs): `JSON.parse` of a vote 0.15 to 0.22 µs; `CmdFrameSchema.safeParse` 1.0 to 4.2 µs; `ServerFrameSchema.safeParse` 2.8 to 3.1 µs for `poker.voted` and 1.4 µs for an ack; `JSON.stringify` of the event 0.1 µs. So validation, in and out, is most of a vote's CPU; the reducer is the rest. At the load test's 5,000 sockets the API used under a third of a core (`docs/v9/evidence/load.md`), so none of this is a bottleneck: it is the cost a deletion would save, not a limit.

Per vote on the wire: one `evt` of about 120 bytes written by Bun to all 30 sockets, one ack. Per vote in Postgres: nothing synchronous; one debounced snapshot write of about 19 KB per room per 250 ms of activity (below). A joining seat's `welcome` and the join's events average 2.5 KB per seat in a 30-seat room.

Live (beta host, `audit-server-live.md`): command and fan-out durations in single milliseconds up to the 99th percentile; peaks of tens of sockets and rooms.

### Q2. Postgres

Statements by trigger (code; live counts in `audit-server-live.md`):

| Trigger | Statements |
|-|-|
| Socket upgrade, any room (`ws/edge.ts:127` → `app/rooms.ts:316-332`) | `resolveAddress` on every upgrade (the `known` map is only a fallback while Postgres is away, `app/rooms.ts:96-110`); `touchAddress` once per address per UTC day, detached |
| First hello for a room not loaded (`db/store.ts:161-177`) | BEGIN, `findRoom`, `primaryAddress`, `claimRoom` (one upsert), `loadOpenTopics`, `roundCounters` (one or two), COMMIT; a cold start adds a history row write |
| A vote | none synchronous; the snapshot write below; a `visitor_day` insert for a seat's first vote of the UTC day |
| Snapshot write, per room at most every 250 ms while it changes (`db/store.ts:117-141`, `db/rooms.ts:112-129`) | BEGIN, one conditional UPDATE (`state` jsonb, about 19 KB at 30 seats, of which 10.7 KB is the 256-key dedupe log), COMMIT |
| A reveal (`db/history.ts:99-126`, `db/rounds.ts:19-39`) | the snapshot write; BEGIN, insert round (`ON CONFLICT DO NOTHING`), one multi-row insert of the votes, COMMIT |
| A decision | one UPDATE of the topic; with a topic event, the history row write |
| A `room.*` or `topic.*` event (`db/history.ts:59-98`) | only when the row or a topic changed (diffed in memory): BEGIN, UPDATE room, SAVEPOINT, SELECT the room's tracker refs, one INSERT … ON CONFLICT per changed topic, a DELETE for removed ones, RELEASE, COMMIT |
| Release on idle or drain | BEGIN, UPDATE snapshot, UPDATE owner = NULL, COMMIT |
| `GET /rooms/:slug` (`app/rooms.ts:213-255`) | `resolveAddress`, `findRoom` |
| `GET /rooms/:slug/topics` and `/summary` (`app/rooms.ts:136-166`) | `resolveAddress`, `findRoom`, `primaryAddress`, two `listHistory` selects: five |
| `POST /rooms` | BEGIN, insert room, `findClaimable` and `claimAddress` per draw, optional `bookName` (nested: SAVEPOINT), `setRoomName`, COMMIT |
| `/api/health` (`app/compose.ts:133-139`, `app/rooms.ts:335-353`) | `SELECT 1` per probe |

Snapshot writes: debounced 250 ms (`limits.ts:31`), coalesced per room, about 19 KB for a 30-seat room with a full dedupe log (measured; the log is 56 % of it, the seats 2.4 KB, the token hashes 3.6 KB). Live: the snapshot UPDATE is the most frequent real write, at about a millisecond (`audit-server-live.md`).

Indexes against the queries (`db/schema.ts`): every hot statement has its index. `resolveAddress` uses the slug key and the partial unique `room_slug_one_primary_per_room` (`schema.ts:78-80`); snapshot statements the `room_snapshot` key; `roundCounters` `round_room_no_unique` and `round_topic_attempt_unique`; `listHistory` and `loadOpenTopics` `topic_room_position_idx` and `round_room_no_unique`; the rollup `round_revealed_at_idx`, `room_created_at_idx` and `visitor_day_visitor_idx` (`schema.ts:173,58,201`). Without an index, and fine at their rate: the hourly sweep `DELETE … WHERE expires_at <` (`db/rooms.ts:147-154`, a scan of the small UNLOGGED table) and `readStats`'s per-metric reads of `stat_daily`, whose key leads with `day` (`db/rollups.ts:234-259`, cached 60 s in the process, `app/stats.ts:62-70`). `visitor_day_visitor_idx` serves only `estimators_new`, which nothing reads (O1).

Pool: 10 connections (`db/client.ts:26`), `statement_timeout` and `lock_timeout` 10 s, `idle_in_transaction_session_timeout` 60 s (`client.ts:14-18`). The load test's 500 rooms ran through the pre-Effect pool; the current one is unmeasured under load (Q4).

Transactions: `transact` is `sql.withTransaction` (basalt-server 1.13 `src/effect/transactions.ts:22`); nested, it becomes a savepoint, which production shows (SAVEPOINT and RELEASE SAVEPOINT spans). Nesting sites: `writeQueue` inside the history row write (finding 2), `bookName` inside `POST /rooms` (`app/rooms.ts:175-191`; kept, as `setName` calls `bookName` alone). Single-statement transactions: the snapshot write (finding 1).

N+1: none. `listHistory` reads topics and rounds in two statements (`db/rounds.ts:76-93`) and `listTopics` the votes in a third; `writeQueue` runs one statement per changed topic inside one transaction (`db/topics.ts:131-149`), which is N statements for a paste of N topics (at most 200, `LIMITS.openTopics`), not N+1 reads. `readStats` runs six statements in sequence per uncached read.

Retry policy (`db/resilience.ts`): `guarded` turns a connection error or a wait past 10 s into `DbUnavailable` and anything else into `DbDefect` (`62-80`); `retryWhileDown` retries an outage forever, exponential from 100 ms capped at 5 s, jittered (`86-95`); `retryBriefly` for 2 s (`98-105`); a defect is never retried.

A Postgres outage and live rooms: rooms play on from memory (the runtime never awaits a port inside a step, `runtime.ts:1-8`). Snapshot writes wait, coalesced to one per room; history writes queue per room without coalescing (`db/history.ts:55-56`); health answers 200 `degraded` with `postgres_unreachable` (`app/compose.ts:133-139`); `POST /rooms` answers 503 after 2 s; a hello for a room this process has not loaded fails its claim after 2 s and is closed 1013 (`runtime.ts:742-747`); an upgrade for an address resolved before is admitted from `known`, any other is 503. Jobs wait out the outage and do not overlap (`Schedule.spaced` counts from the end of a tick). On SIGTERM during an outage, writes still queued get `FLUSH_WAIT` 5 s and are then given up (`app/compose.ts:35,64-74`): rounds revealed during the outage are lost, which `docs/v9/ARCHITECTURE.md:239` states as the limit. Proven by `apps/api/test/outage.server.test.ts` (5 s in the tier, 60 s nightly).

### Q3. The jobs

| Job | Schedule | Cost | Notes |
|-|-|-|-|
| `jobs/expiry.ts` | at boot, then 1 h after each end | two DELETEs (expired snapshots, `visitor_day` past 13 months), no transaction | live: an order of magnitude slower than the other statements, cause unverified |
| `jobs/rollup.ts` | at boot, then 1 h after each end | `firstDayToRoll` (one, or two on an empty table), then per day from the last rolled day to today one transaction: advisory lock, seven compute statements, a DELETE and a multi-row INSERT (`db/rollups.ts:50-141`) | normally one day per tick, two on the first tick of a new day; a handoff's second container skips on the lock |
| `jobs/tables-open.ts` | at boot, then 5 min after each end | one upsert with `greatest()` (`db/rollups.ts:144-151`) | already one query; a sample during an outage is dropped |
| `jobs/data-figures/` | by hand, `make data-figures` (`Makefile:331-333`) | ten read-only queries | not in the server; fallow's "unused file" for `command.ts` and `scripts/data-figures.ts` is a false positive (the Makefile is the entry) |
| `jobs/import-v1/` | once, at the cutover, `make import-v1` (`Makefile:324-326`) | the dump's size | not in the server |

Overlap: all three server jobs start together at boot; the beta host rolls on every push to lane `app` (dozens of versions in the seven days, `audit-server-live.md`), so each deploy runs a sweep, a rollup tick and a sample at once, measured in milliseconds. No job overlaps itself (`Schedule.spaced`). A job that could be one query: `tables-open` is one; `computeDay`'s seven statements could share scans, but they run hourly in milliseconds and a rewrite risks the metrics' meaning, so no proposal. Work that runs though nothing reads it: `rooms_active`, `estimators` and `estimators_new` (O1).

### Q4. The load evidence

Measured (`docs/v9/evidence/load.md`, 2026-11-22, rerun 2026-12-03): 500 rooms of 10 seats, 5,000 sockets, three rounds, 1 % churn per minute, on the mini's 4-CPU Colima VM with the generator beside the server. Fan-out p99 8 ms steady and 4 ms outside a handoff; 15,000 of 15,000 acknowledged votes found at the reveals; 0 errors. The API peaked at 29 to 33 % of a core and 111 to 147 MiB. A handoff: a reconnect storm of 2,539 upgrades per second, the new API at 93 % of a core, seats without a socket 4.3 s at the median and 5.7 s at most, dominated by the client's first wait and the proxy's two failed health checks. The rerun on a loaded host (load 43 to 78) met every threshold with p99 up to 55 ms. The limit found was the generator, not the server (k6 throttled at two CPUs reported 598 ms). `transport.md`: the bake-off of the transport adapters (Bun's native handler won on p99; a 256 KB backpressure limit closes a slow consumer; publishing megabytes in one turn closes a reading seat too).

The bottleneck that showed: the single core of the new process during the reconnect storm; nothing in the steady state.

Still unmeasured, and what the cutover needs:

- **The API as it is today.** Both runs predate `168bb6f8` (2026-12-09, "port apps/api to basalt-server's Effect services"), which replaced the database layer, the pool and the retries. `make load` and `make load HANDOFF=1` on the ported API are the first need.
- **30-seat rooms.** The profile uses 10 seats; the product allows 30 players and 20 spectators (`LIMITS`, `protocol/names.ts:137-138`). Per command the runtime's work does not grow with seats (one encode per room), but the snapshot grows (19 KB at 30 seats) and the reconnect storm triples per room.
- **Rooms per process above 500 and sockets above 5,000**, and any run on the VPS: every run so far is the mini's VM.
- **The HTTP side.** The k6 profile calls only `/api/health`, `POST /api/rooms` and the socket (`load/k6/room.ts:135,171`, `scenario.ts:49`); the room app's lookup, summary and insights reads, `/api/otel` and `/api/stats` carry no load in it, though summary and topics are, with the lookup, the API's busiest routes on the beta host.
- **A reconnect storm's Postgres cost.** Every upgrade runs `resolveAddress`, so 5,000 resumes are 5,000 statements through 10 connections; the handoff run measured it only before the port.
- **A Postgres outage under load**, and a long room (200 topics, the full dedupe log) for snapshot size and `writeQueue`.

### Q5. Live telemetry (beta host, 7 days to 2026-12-09 18:50 UTC)

All figures: `audit-server-live.md`; raw: `audit-server-live-raw.json`. Conclusions:

- Sampling: Traefik's spans are a 0.1 sample. The API's database spans exist only since this morning's Effect port and are not sampled, so they cover about 11 hours; command spans cover six of the seven days. `clickstack_service_health` finds nothing: fpp-api emits no server-kind span (no HTTP request span), so routes are read at the edge.
- Spans by name: `postgres` dominates, then `fpp.command`, `sql.transaction` with matching BEGIN and COMMIT, `sql.connect`, SAVEPOINT pairs. Every command type completes in milliseconds; the reveal is the slowest.
- Errors: no span with status Error; no 5xx at the edge for the beta host.
- Database: the health probe's `SELECT 1` is about three quarters of the `postgres` spans (one every 5 s). Then the snapshot UPDATE, `resolveAddress`, `findRoom`, the tables-open upsert. Statements take about a millisecond; the hourly jobs' first statements (`SELECT max(day)` and the snapshot sweep) are an order of magnitude slower, cause unverified.
- Load: peaks of tens of sockets and rooms; the service rolled dozens of versions in the window.

### Q6. HTTP routes

Twelve routes: `GET /api/health`, `GET /api/version`, `POST /api/rooms`, `GET /api/rooms/:slug`, `PUT …/access`, `PUT …/name`, `GET …/topics`, `GET …/summary`, `GET /api/stats`, `POST /api/contact`, `POST /api/feedback`, `POST /api/otel`.

Hot on the beta host (edge sample, `audit-server-live.md`): the lookup `GET /rooms/:slug` first, then the room app's files, socket upgrades, `/summary`, the `/room` shell, `/api/otel`, `/api/stats`, `/topics`. Rare: `/version`, `/access`, `/name`, `/feedback`, `/contact`. `/summary` is driven by the client: three reads per seat whenever a topic's state or final or the count of revealed rounds changes (`use-summary.ts:7,26-47`), and the insights panel reads `/topics` after each reveal (`apps/room/src/features/insights/use-insights.ts:52-105`). In a 30-seat room with the panel open, one reveal is up to 90 summary reads of five statements each (unverified how many seats keep the panel mounted).

Caching headers: `/api/stats` `public, max-age=60, stale-while-revalidate=300` and a 60 s in-process copy with one load in flight (`http/stats.ts:10-13`, `app/stats.ts:62-70`); hashed room files `public, max-age=31536000, immutable`, the shell and unhashed files `no-cache` (`http/spa.ts:17,36,52`); history routes `no-store` (`http/history.ts:268,309`); a refused upgrade `no-store` (`ws/edge.ts:104`); the lookup sets none (`http/rooms.ts:133-149`).

`app/rate-limit.ts` per request: filters the overall window and sweeps every client key (`rate-limit.ts:31-38`), and copies the client's stamps (`43`): O(clients + overall stamps). The overall cap bounds it: 30 per 10 min for messages, 3,000 for `/api/otel` (`app/browser-logs.ts:13-14`), so at worst a filter over 3,000 numbers per request.

`http/spa.ts`: one `existsSync` at boot; per request `new URL` (also parsed in `bun.transport.ts:66` and again by Elysia for `/api`), and for a file one `Bun.file(...).exists()` stat; the shell is streamed with `Bun.file` each time. Cheap; no finding.

### Q7. Defects on the hot path

| Where | What | Effect |
|-|-|-|
| `apps/api/src/app/rooms.ts:77` | `known`: one entry per distinct address resolved, never pruned (only deleted when an address resolves to nothing, `:104`) | grows for the process's life; a deploy resets it. Small per entry; unbounded in a long-lived production process |
| `apps/api/src/app/rooms.ts:79` | `touched`: one entry per address visited, kept after its day has passed | same |
| `packages/room-core/src/runtime/runtime.ts:454` with `apps/api/src/db/store.ts:134,188` | a hello for a room whose release is still being written awaits `releasing` without a bound; the release retries for as long as Postgres is away | during an outage, a room released after its last socket left cannot be entered again until Postgres returns; the client times out and retries, where a room never loaded answers 1013 after 2 s. Unverified by a test |
| `apps/api/src/db/history.ts:55-56` | history writes chain per room during an outage, none coalesced | memory grows with the events of the outage; what is still queued at a stop is dropped, which ARCHITECTURE.md:239 accepts |

Checked and bounded: the clock heap keeps cancelled entries until they surface (`ws/clock.ts:74-77`), at most two per reconnect within the 120 s hold; the address attempts map is pruned past 1,024 entries (`runtime.ts:684-685`); history's remembered rows clear at 10,000 (`db/history.ts:28,80`); `peers` is a WeakMap (`ws/edge.ts:147`); the serial queue deletes a drained key (`core/serial-queue.ts:16`); the heartbeat stops with no socket (`runtime.ts:535-546`); room timers stop on release and loss (`484-496`); `within` cancels its timer (`ws/edge.ts:167`); an idle room is released 130 s after its last socket (`runtime.ts:525-531`). No listener is added outside Bun's handler object.

## 3. Findings

### F1. The snapshot write's one-statement transaction

- **There:** `db/store.ts:121-133` wraps `writeSnapshot` (one conditional UPDATE) and, only when `release` is true, `releaseRoom`, in `transact`. Live: BEGIN and COMMIT spans follow `sql.transaction`, and the snapshot UPDATE is their largest source.
- **Change:** `transact` only on the release path; a plain write runs `writeSnapshot` alone under `guarded` and `retryWhileDown`. Two round trips fewer per snapshot write.
- **Must not change:** the epoch and owner fence (one statement, so atomic by itself); release writing the snapshot and clearing the owner together; `lost` handling and `epochs` cleanup (`store.ts:134-140`).
- **Risk, size:** low, S.
- **Proof:** `apps/api/test/db/store.server.test.ts`, `persistence.server.test.ts`, `processes.server.test.ts` (the fence), `handoff/handoff.server.test.ts`, `outage.server.test.ts`: `factory slot run -- make test-server`, unchanged.

### F2. The nested transaction of the queue write

- **There:** `db/history.ts:86-90` runs `updateRoom` and `writeQueue` in `transact`; `writeQueue` opens its own `transactions.run` (`db/topics.ts:119-121`), which inside a transaction is a savepoint. `writeQueue` has no other caller (`rg writeQueue`). Live: SAVEPOINT and RELEASE SAVEPOINT pairs.
- **Change:** delete `writeQueue`'s `transactions.run`, so it follows `db/AGENTS.md:6` ("a repository never opens its own unless it needs to group its own statements"): its one caller groups them.
- **Must not change:** the row, the queue and the removals commit together or not at all; `bookName` keeps its own transaction (`setName` calls it alone).
- **Risk, size:** low, S.
- **Proof:** `apps/api/test/db/store.server.test.ts` (queue and tracker-reference cases), `persistence.server.test.ts`, `outage.server.test.ts`.

### F3. History reads re-read what the address lookup joined

- **There:** `readHistory` (`app/rooms.ts:136-166`) runs `keyOf` → `resolveAddress`, which already joins the room and its primary address (`db/addresses.ts:131-137`), then `findRoom` and `primaryAddress` again, then `listHistory`'s two selects. Five statements per `/topics` or `/summary`, the API's busiest data routes, re-read by every seat after each change.
- **Change:** take `primarySlug` from the resolved address and drop `primaryAddress`; in the same or a second pull request select `r.name` in `resolveAddress` and drop `findRoom` (the row only supplies the name and the existence check, which the join already makes). Three statements instead of five.
- **Must not change:** `known`'s fallback and `touched` for the socket directory, which share `keyOf`; the shown slug (live, else primary, else the asked address, `:161`); `unknown_room` for a missing row.
- **Risk, size:** low, S for `primaryAddress`, M with `findRoom` (it changes a shared query).
- **Proof:** `apps/api/test/history.server.test.ts`, `apps/api/test/db/store.server.test.ts` (`resolveAddress` cases), `src/http/history.format.test.ts`.

### F4. A v1 document on master

- **There:** `docs/server-reference.md` (386 lines) describes `apps/server`, `message.handler.ts` and `@fpp/shared`, none of which master tracks; `docs/README.md:70` indexes it as "v1's WebSocket server"; `git cat-file -e origin/v1:docs/server-reference.md` succeeds. The checkout holds untracked `apps/server` and `apps/web` build leftovers, which an agent may take for code.
- **Change:** delete the file and its index row; v1 is read with `git show origin/v1:<path>` (root `AGENTS.md`).
- **Must not change:** nothing on `v1`.
- **Risk, size:** none, S. **Proof:** `make check-fast` (the docs checks); `rg server-reference` finds no other pointer.

### F5. One history handler written twice

- **There:** `http/history.ts:242-273` and `283-314` differ only in the API call and the CSV and Markdown formatters (fallow clone groups of 22, 11 and 8 lines, the 8 shared with `http/rooms.ts:178-185`).
- **Change:** one handler built from `(read, csv, markdown)`, used by both routes.
- **Must not change:** the route schemas (Eden's types and OpenAPI), status codes, `no-store`, content types.
- **Risk, size:** low, S. **Proof:** `apps/api/test/history.server.test.ts`, `src/http/history.format.test.ts`, `tsc` (the Eden type).

### F6. Quadratic grouping in the history reads

- **There:** `db/rounds.ts:91` and `:113` rebuild a topic's array for every round or vote row.
- **Change:** push into the existing array. Same output, same order.
- **Risk, size:** none, S. **Proof:** `apps/api/test/db/jsonb.server.test.ts`, `store.server.test.ts`, `history.server.test.ts`.

### F7. Outgoing frame validation

- **There:** `ws/edge.ts:154-158`: every sent and published frame goes through `ServerFrameSchema.safeParse` (a union of eight frame schemas) before `JSON.stringify`. Measured 5.2 µs of a 13.7 µs vote. The schemas are non-strict `z.object` (`protocol/schema.ts`), and `encode` stringifies the original `frame`, so a card added to `poker.voted`'s payload would pass and be sent: it guards the shape, not invariant 4, which `publish` (`project.ts:61-68`) and the telemetry content test hold. The type of every frame is already checked against its schema at compile time (`schema.ts:364-388`), and the contract suite sends the protocol fixtures through the adapter.
- **Change:** `encode` becomes `JSON.stringify`; the line in `ws/AGENTS.md:11` and the clause of `.claude/rules/transport.md` ("validate outgoing frames yourself") go with it.
- **Must not change:** the frames on the wire; the contract suite.
- **Risk, size:** S; the owner's call, because a rule names the mechanism. What is lost: a frame of the wrong shape built at run time (from data the types did not see, such as a snapshot another build wrote) would reach clients instead of throwing in the process.
- **Proof:** `bun test apps/api/test/contract`, `packages/room-core/test/protocol.test.ts`, the simulator seeds.

### F8. Dead and test-only exports

- **There:** `TopicWithRounds` (`db/rounds.ts:68`): one reference, its declaration (`rg -w`). Only tests and fixtures call `loadRoom` (`db/rooms.ts:27`), `listTopics` (`db/rounds.ts:96`), `upsertTopics` (`db/topics.ts:34`) and `upsertDailyStat` (`db/visitors.ts:41`) (`rg` over `apps/api`, `apps/site`, `packages`). fallow's other unused types in `apps/api/src` are used inside their files (only the `export` is unused).
- **Change:** delete `TopicWithRounds` (code only). Moving the four functions into `apps/api/test` changes tests and code together, so it is a second, reviewed step, or they stay.
- **Risk, size:** none for the type, S; low for the move, S. **Proof:** `tsc` in `make check-fast`; the server tier for the move.

### Owner decisions (no proposal)

- **O1. Rollup metrics nothing reads.** `computeDay` writes `rooms_active`, `estimators` and `estimators_new` every hour (`db/rollups.ts:72-87`, the last with a `NOT EXISTS` probe per device); `readStats` (`db/rollups.ts:227-317`), the data-figures queries and the site read none of them (`rg` over the repo: only tests, the importer and docs). `docs/v9/ARCHITECTURE.md:339` gives `visitor_day` the purpose of counting estimators, returning ones and retention, so they serve SQL by hand. Dropping them would also make the device-day pipeline (`runtime.ts:765-774`, `db/history.ts:141-144`, `visitor_day`) dead; invariant 5 and the cutover's import depend on it. Keep unless the owner drops the question.
- **O2. The health probe.** Each `/api/health` runs `SELECT 1` with a 1 s bound; a probe every few seconds produces one traced statement each since the Effect port, about three quarters of the API's database spans (`audit-server-live.md`). Each costs Postgres about a millisecond; the cost is telemetry volume. Whether a probe should be traced is basalt-server's tracing (rule `upstream-first.md`): a signal there, not a change here.
- **O3. Client re-reads (apps/room, cross-area).** The summary panel reads at once and again at 1.5 s and 5 s after each change (`use-summary.ts:7,41-42`); the insights panel reads `/topics` after each reveal; the server builds the summary from the same `listHistory` the topics route returns (`app/rooms.ts:300-309`). One read for both panels would cut the room's history load by about half; that is a client change for the room audit.

## 4. Proposals in shipping order

Each is one pull request that ships and reverts alone.

1. **F4**: delete `docs/server-reference.md` and its row in `docs/README.md`. Proof: `make check-fast`.
2. **F8a**: delete `TopicWithRounds` from `apps/api/src/db/rounds.ts`. Proof: `make check-fast`.
3. **F6**: push instead of copy in `listHistory` and `listTopics`. Proof: `make check-fast`, `factory slot run -- make test-server`.
4. **F1**: no transaction around a plain snapshot write. Proof: `factory slot run -- make test-server` (store, persistence, processes, handoff, outage).
5. **F2**: `writeQueue` without its own transaction. Proof: the same.
6. **F3a**: `readHistory` takes the primary address from `resolveAddress`. Proof: `history.server.test.ts`, `store.server.test.ts`.
7. **F3b**: `resolveAddress` selects the room's name; `readHistory` and `lookup` drop `findRoom`. Proof: the same plus `compose.server.test.ts`.
8. **F5**: one history handler. Proof: `history.server.test.ts`, `history.format.test.ts`, `tsc`.
9. **F7**, only on the owner's word: `encode` without `safeParse`, with its rule lines. Proof: `bun test apps/api/test/contract`, `make check-fast`.
10. **F8b**, optional and reviewed on its own: the four test-only repository functions move to `apps/api/test`.

Before the cutover, and not a deletion: rerun `make load` and `make load HANDOFF=1` on the Effect-ported API (Q4).

## 5. Could not check

- Absolute request and command rates: the edge is sampled 0.1, the API's database spans cover only the hours since the Effect port, and command spans may follow the client's sampling decision; the beta host's rates are relative only.
- The cause of the slow first statements of the hourly jobs (cold connection, plan, or table size on the beta host): unverified.
- How many seats keep the summary or insights panel mounted (O3), so the real summary load per reveal is an upper bound.
- The size of `stat_daily` and `room_snapshot` on the beta host: no read access to its database was used.
- Postgres outage and reconnect-storm behaviour of the Effect-ported pool under load: not run (read-only audit).
- The hello wait on a releasing room (Q7, third row): read from the code, not reproduced.
- The production v1 server (`fpp-server`): out of this area.
